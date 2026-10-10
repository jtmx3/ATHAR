import { readFile, writeFile, mkdir, open, rm } from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { NodeIO, PropertyType, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, prune, reorder, simplify, compressTexture, listTextureSlots } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import validator from 'gltf-validator';
import { MeshoptDecoder as AppDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { publishVerified } from './physical-publication.mjs';
import { compareStructure, NODE_TRANSFORM_EPSILON } from './structural-comparison.mjs';
import { inputPath, planPaths, resolveOptions, sizeReduction, formatReport } from './config.mjs';

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const arrayHash = (accessor) => accessor ? hash(new Uint8Array(accessor.getArray().buffer, accessor.getArray().byteOffset, accessor.getArray().byteLength)) : null;
// Version 0 is supported by the application's existing Three/Drei decoder.
const encoder = { ...MeshoptEncoder, encodeGltfBuffer: (source, count, stride, mode) => MeshoptEncoder.encodeGltfBuffer(source, count, stride, mode, 0) };
export async function createIO(decoder = MeshoptDecoder) {
  await Promise.all([MeshoptEncoder.ready, decoder.ready, MeshoptSimplifier.ready]);
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': encoder, 'meshopt.decoder': decoder });
}
const validate = (bytes) => validator.validateBytes(new Uint8Array(bytes), { format: 'glb', maxIssues: 0, writeTimestamp: false });
async function load(bytes, io) {
  const json = await io.binaryToJSON(bytes);
  const known = new Set(ALL_EXTENSIONS.map((extension) => extension.EXTENSION_NAME));
  for (const name of json.json.extensionsUsed ?? []) if (!known.has(name)) throw new Error(`Unsupported extension: ${name}; refusing to discard it.`);
  if ((json.json.extensionsUsed ?? []).includes('KHR_texture_basisu')) throw new Error('KTX2/Basis textures require a separate loader and transcoder workflow.');
  const checked = await validate(bytes);
  if (checked.issues.numErrors) throw new Error(`Input GLB has ${checked.issues.numErrors} Khronos validation error(s).`);
  return { doc: await io.readJSON(json), checked };
}
export async function metrics(doc, bytes, file) {
  const root = doc.getRoot();
  let primitives = 0, vertices = 0, triangles = 0, nonTriangles = 0, morphTargets = 0;
  for (const mesh of root.listMeshes()) for (const primitive of mesh.listPrimitives()) {
    primitives++; morphTargets += primitive.listTargets().length;
    vertices += primitive.getAttribute('POSITION')?.getCount() ?? 0;
    const count = (primitive.getIndices() ?? primitive.getAttribute('POSITION'))?.getCount() ?? 0;
    const mode = primitive.getMode();
    if (mode === 4) triangles += count / 3;
    else if (mode === 5 || mode === 6) triangles += Math.max(0, count - 2);
    else nonTriangles++;
  }
  const textures = await Promise.all(root.listTextures().map(async (texture) => {
    let dimensions = {};
    try { dimensions = await sharp(texture.getImage()).metadata(); } catch { /* Report unknown, never invent dimensions. */ }
    return { name: texture.getName(), mimeType: texture.getMimeType(), width: dimensions.width ?? null, height: dimensions.height ?? null, slots: listTextureSlots(texture) };
  }));
  return { file, bytes: bytes.length, scenes: root.listScenes().length, meshes: root.listMeshes().length, primitives, vertices, triangles, nonTriangles, materials: root.listMaterials().length, textures, largestTextureEdge: textures.length ? Math.max(...textures.map((t) => Math.max(t.width ?? 0, t.height ?? 0))) || null : 0, animations: root.listAnimations().length, animationChannels: root.listAnimations().reduce((sum, a) => sum + a.listChannels().length, 0), skins: root.listSkins().length, skinnedNodes: root.listNodes().filter((n) => n.getSkin()).length, morphTargets, extensionsUsed: root.listExtensionsUsed().map((e) => e.extensionName).sort(), extensionsRequired: root.listExtensionsRequired().map((e) => e.extensionName).sort() };
}
// Scene bindings and motion data are compared independently of deduplication counts.
export function structure(doc) {
  const root = doc.getRoot(), nodes = root.listNodes();
  const nodeId = (node) => nodes.indexOf(node);
  function materialBindings(material) {
    if (!material) return null;
    const edges = [], seen = new Set();
    function walk(property, prefix) {
      if (seen.has(property)) return;
      seen.add(property);
      for (const edge of doc.getGraph().listChildEdges(property)) {
        const child = edge.getChild(), slot = `${prefix}/${edge.getName()}`;
        if (child.propertyType === PropertyType.TEXTURE) edges.push([slot, root.listTextures().indexOf(child), Boolean(child.getImage()?.length)]);
        else if (child.propertyType !== PropertyType.TEXTURE_INFO) walk(child, slot);
      }
    }
    walk(material, 'material');
    return { reference: root.listMaterials().indexOf(material), baseColor: material.getBaseColorFactor(), metallic: material.getMetallicFactor(), roughness: material.getRoughnessFactor(), alpha: material.getAlphaMode(), cutoff: material.getAlphaCutoff(), doubleSided: material.getDoubleSided(), emissive: material.getEmissiveFactor(), textures: edges.sort((a, b) => a[0].localeCompare(b[0])) };
  }
  return {
    scenes: root.listScenes().map((scene) => scene.listChildren().map(nodeId)),
    nodes: nodes.map((node) => ({ children: node.listChildren().map(nodeId), mesh: root.listMeshes().indexOf(node.getMesh()), matrix: node.getMatrix(), weights: node.getWeights(), skin: root.listSkins().indexOf(node.getSkin()), primitives: node.getMesh()?.listPrimitives().map((p) => ({ mode: p.getMode(), semantics: p.listSemantics().sort(), targets: p.listTargets().map((t) => t.listSemantics().sort()), material: materialBindings(p.getMaterial()) })) ?? null })),
    animations: root.listAnimations().map((a) => a.listChannels().map((c) => ({ node: nodeId(c.getTargetNode()), path: c.getTargetPath(), interpolation: c.getSampler().getInterpolation(), input: arrayHash(c.getSampler().getInput()), output: arrayHash(c.getSampler().getOutput()) }))),
    skins: root.listSkins().map((s) => ({ joints: s.listJoints().map(nodeId), skeleton: nodeId(s.getSkeleton()), matrices: arrayHash(s.getInverseBindMatrices()) })),
  };
}
export function gate(before, after, beforeStructure, afterStructure, options) {
  const reachable = new Set();
  const visit = (index) => { if (reachable.has(index)) return; reachable.add(index); for (const child of afterStructure.nodes[index]?.children ?? []) visit(child); };
  afterStructure.scenes.flat().forEach(visit);
  if (!after.scenes || !after.primitives || !after.vertices || ![...reachable].some((index) => afterStructure.nodes[index]?.primitives?.length)) throw new Error('Output has no renderable scene mesh data.');
  const structuralDifferences = compareStructure(beforeStructure, afterStructure);
  if (structuralDifferences.length) {
    const fields = structuralDifferences.map((d) => `${d.path}: ${JSON.stringify(d.before)} -> ${JSON.stringify(d.after)} (${d.reason})`).join('; ');
    const error = new Error(`Scene, material/texture bindings, animation, skin or morph structure changed unexpectedly. ${fields}`);
    error.structuralDifferences = structuralDifferences;
    throw error;
  }
  if (options.simplify === null && before.triangles !== after.triangles) throw new Error('Triangle count changed without explicit simplification.');
  if (before.textures.some((t) => t.slots.length) && !after.textures.length) throw new Error('Bound textures were removed.');
}

export const CONTENT_FINGERPRINT_VERSION = 1;
/** Identity of decoded content, independent of pathname and compressed byte layout. */
export async function contentFingerprint(doc, bytes) {
  const root = doc.getRoot();
  const { file: ignoredFile, bytes: ignoredBytes, ...counts } = await metrics(doc, bytes, 'fingerprint');
  void ignoredFile; void ignoredBytes;
  const accessor = (a) => a ? { type: a.getType(), componentType: a.getComponentType(), normalized: a.getNormalized(), count: a.getCount(), sha256: arrayHash(a) } : null;
  const content = {
    version: CONTENT_FINGERPRINT_VERSION,
    counts,
    defaultScene: root.listScenes().indexOf(root.getDefaultScene()),
    structure: structure(doc),
    geometry: root.listMeshes().map((mesh) => ({ weights: mesh.getWeights(), primitives: mesh.listPrimitives().map((p) => ({
      indices: accessor(p.getIndices()),
      attributes: Object.fromEntries(p.listSemantics().sort().map((name) => [name, accessor(p.getAttribute(name))])),
      targets: p.listTargets().map((t) => Object.fromEntries(t.listSemantics().sort().map((name) => [name, accessor(t.getAttribute(name))]))),
    })) })),
    images: root.listTextures().map((t) => ({ sha256: hash(t.getImage()), format: t.getMimeType() })),
    bounds: root.listScenes().map((scene) => getBounds(scene)),
    animationAccessors: root.listAnimations().map((a) => a.listSamplers().map((s) => ({ input: accessor(s.getInput()), output: accessor(s.getOutput()) }))),
    skinAccessors: root.listSkins().map((s) => accessor(s.getInverseBindMatrices())),
  };
  return { version: CONTENT_FINGERPRINT_VERSION, sha256: hash(JSON.stringify(content)), content };
}

/** Fresh physical bytes, fresh document and application Meshopt decoder at each boundary. */
export async function verifyPhysicalOutput(file, expected) {
  const bytes = await readFile(file), physicalSHA256 = hash(bytes);
  if (physicalSHA256 !== expected.sha256) throw new Error(`Physical output SHA-256 mismatch: ${file}; expected ${expected.sha256}, received ${physicalSHA256}`);
  const io = await createIO(AppDecoder);
  const { doc, checked } = await load(bytes, io);
  const physicalMetrics = await metrics(doc, bytes, file);
  gate(expected.inputMetrics, physicalMetrics, expected.inputStructure, structure(doc), expected.options);
  const fingerprint = await contentFingerprint(doc, bytes);
  if (fingerprint.sha256 !== expected.fingerprint.sha256) throw new Error(`Physical output content fingerprint mismatch: ${file}`);
  doc.getRoot().listExtensionsUsed().find((e) => e.extensionName === 'EXT_meshopt_compression')?.dispose();
  const decodedValidation = await validate(await io.writeBinary(doc));
  if (decodedValidation.issues.numErrors) throw new Error(`Decoded physical output Khronos validation failed: ${file}`);
  return { path: file, sha256: physicalSHA256, fingerprint: { version: fingerprint.version, sha256: fingerprint.sha256 }, validation: { status: 'PASS', compressed: checked, decoded: decodedValidation } };
}

async function persistReport(report, directory) {
  await mkdir(directory, { recursive: true });
  const base = path.join(directory, `${report.landmark.replace(/[^a-z0-9_-]/gi, '_')}-${Date.now()}-${randomUUID().slice(0, 8)}`);
  await writeFile(`${base}.json`, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  await writeFile(`${base}.txt`, formatReport(report), { flag: 'wx' });
  return `${base}.txt`;
}
export async function inspectAsset(file) {
  const source = await inputPath(file), bytes = await readFile(source), io = await createIO();
  const { doc, checked } = await load(bytes, io);
  return { landmark: path.basename(source, '.glb'), input: await metrics(doc, bytes, source), warnings: checked.issues.messages.map((m) => `${m.code}: ${m.message}`) };
}
export async function optimizeAsset(input, output, rawOptions = {}) {
  const options = resolveOptions(rawOptions);
  const runId = randomUUID();
  let report = { runId, publication: { status: 'NOT_PUBLISHED' }, landmark: path.basename(input, '.glb'), input: { file: input }, options, warnings: [] };
  let lock, paths;
  try {
    paths = await planPaths(input, output, options);
    await mkdir(path.dirname(paths.output), { recursive: true });
    lock = await open(`${paths.output}.asset3d.lock`, 'wx');
    const sourceBytes = await readFile(paths.input), sourceHash = hash(sourceBytes);
    let priorBytes = null;
    try { priorBytes = await readFile(paths.output); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    const io = await createIO(), { doc, checked } = await load(sourceBytes, io);
    report.input = await metrics(doc, sourceBytes, paths.input);
    const beforeStructure = structure(doc);
    report.provenance = { runId, canonicalInputPath: paths.input, canonicalOutputPath: paths.output, inputSHA256: sourceHash, settings: options };
    await doc.transform(dedup({ keepUniqueNames: true, propertyTypes: [PropertyType.ACCESSOR, PropertyType.MATERIAL, PropertyType.TEXTURE] }), prune({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.BUFFER, PropertyType.MATERIAL, PropertyType.TEXTURE], keepAttributes: true, keepSolidTextures: true, keepLeaves: true, keepExtras: true }));
    for (const texture of doc.getRoot().listTextures()) {
      const mime = texture.getMimeType();
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(mime)) throw new Error(`Unsupported texture format: ${mime}`);
      const meta = await sharp(texture.getImage()).metadata();
      const resize = options.textureMax > 0 && Math.max(meta.width, meta.height) > options.textureMax;
      const targetFormat = options.textureFormat === 'preserve' ? undefined : options.textureFormat;
      const convert = targetFormat && mime !== `image/${targetFormat}`;
      if (resize || convert) await compressTexture(texture, { encoder: sharp, targetFormat, quality: options.quality, ...(resize ? { resize: [options.textureMax, options.textureMax] } : {}) });
    }
    if (doc.getRoot().listTextures().some((t) => t.getMimeType() === 'image/webp')) doc.createExtension(EXTTextureWebP).setRequired(true);
    else doc.getRoot().listExtensionsUsed().find((e) => e.extensionName === 'EXT_texture_webp')?.dispose();
    if (options.simplify !== null) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: options.simplify, error: options.simplifyError }));
    await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size', cleanup: false }));
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
    const bytes = await io.writeBinary(doc);
    const decoded = await io.readBinary(bytes);
    report.output = await metrics(decoded, bytes, paths.output);
    gate(report.input, report.output, beforeStructure, structure(decoded), options);
    const intendedFingerprint = await contentFingerprint(decoded, bytes);
    report.provenance.intendedFingerprint = { version: intendedFingerprint.version, sha256: intendedFingerprint.sha256 };
    const compressedValidation = await validate(bytes);
    decoded.getRoot().listExtensionsUsed().find((e) => e.extensionName === 'EXT_meshopt_compression')?.dispose();
    const decodedValidation = await validate(await io.writeBinary(decoded));
    report.validation = { status: 'PASS', compressed: compressedValidation, decoded: decodedValidation };
    if (compressedValidation.issues.numErrors || decodedValidation.issues.numErrors) throw new Error('Khronos validation failed on compressed or decoded output.');
    report.reduction = sizeReduction(sourceBytes.length, bytes.length);
    report.differences = ['meshes', 'primitives', 'vertices', 'triangles', 'materials', 'animations', 'skins', 'morphTargets'].filter((key) => report.input[key] !== report.output[key]).map((key) => `${key}: ${report.input[key]} -> ${report.output[key]}`);
    if (report.input.textures.length !== report.output.textures.length) report.differences.push(`textures: ${report.input.textures.length} -> ${report.output.textures.length}`);
    report.warnings = [...new Set([...checked.issues.messages, ...compressedValidation.issues.messages, ...decodedValidation.issues.messages].map((m) => `${m.code}: ${m.message}`))];
    if (report.reduction.percent <= 0) report.warnings.push('Output is not smaller; technical validity does not guarantee useful optimization.');
    if (options.simplify !== null) report.warnings.push('Geometry simplification requested; inspect silhouettes, detail and animation visually.');
    if (hash(await readFile(paths.input)) !== sourceHash) throw new Error('Input changed during optimization.');
    const expected = { sha256: hash(bytes), fingerprint: intendedFingerprint, inputMetrics: report.input, inputStructure: beforeStructure, options };
    const physical = await publishVerified({ output: paths.output, bytes, priorBytes, runId, publication: report.publication, verify: (file) => verifyPhysicalOutput(file, expected) });
    report.provenance.stagingPhysicalSHA256 = physical.staged.sha256;
    report.provenance.stagingFingerprint = physical.staged.fingerprint;
    report.provenance.finalPhysicalSHA256 = physical.final.sha256;
    report.provenance.finalFingerprint = physical.final.fingerprint;
    report.validation = physical.final.validation;
    report.reportPath = await persistReport(report, paths.reports);
    return report;
  } catch (error) {
    report.failure = error.message;
    report.validation = { ...report.validation, status: 'FAIL' };
    if (report.publication.status !== 'PASS') report.publication.status = 'FAIL';
    if (error.recoveryPath) report.recoveryPath = error.recoveryPath;
    if (error.structuralDifferences) {
      report.structuralDifferences = error.structuralDifferences;
      report.nodeTransformEpsilon = NODE_TRANSFORM_EPSILON;
    }
    // Failed path checks also get reports, but never permit reports beneath public/.
    try {
      const { canonicalPath, isInside, REPO_ROOT } = await import('./config.mjs');
      const directory = await canonicalPath(options.reportDir);
      if (!isInside(directory, await canonicalPath(path.join(REPO_ROOT, 'public')))) error.reportPath = await persistReport(report, directory);
    } catch { /* Keep the original actionable failure. */ }
    throw error;
  } finally {
    if (lock) { await lock.close(); await rm(`${paths.output}.asset3d.lock`, { force: true }); }
  }
}



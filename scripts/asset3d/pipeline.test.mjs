import { spawnSync } from 'node:child_process';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, link, readdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Document } from '@gltf-transform/core';
import sharp from 'sharp';
import { MeshoptDecoder as AppDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { resolveOptions, planPaths, sizeReduction, formatReport, REPO_ROOT } from './config.mjs';
import { parseArguments } from './cli.mjs';
import { compareStructure, NODE_TRANSFORM_EPSILON } from './structural-comparison.mjs';
import { createIO, inspectAsset, optimizeAsset, metrics, structure, gate, contentFingerprint, verifyPhysicalOutput } from './pipeline.mjs';

async function temporary(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'athar-asset3d-'));
  try { await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}
async function fixture(file) {
  const doc = new Document(), buffer = doc.createBuffer();
  const position = doc.createAccessor().setType('VEC3').setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])).setBuffer(buffer);
  const uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array([0, 0, 1, 0, 0, 1])).setBuffer(buffer);
  const tex = doc.createTexture('checker').setMimeType('image/png').setImage(await sharp({ create: { width: 16, height: 16, channels: 4, background: '#cc8844' } }).png().toBuffer());
  const material = doc.createMaterial('sandstone').setBaseColorTexture(tex).setMetallicFactor(0);
  const target = doc.createPrimitiveTarget().setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0.1])).setBuffer(buffer));
  const primitive = doc.createPrimitive().setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array([0,1,2])).setBuffer(buffer)).setAttribute('POSITION', position).setAttribute('TEXCOORD_0', uv).setMaterial(material).addTarget(target);
  primitive.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(new Uint16Array(12)).setBuffer(buffer));
  primitive.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0])).setBuffer(buffer));
  const mesh = doc.createMesh().addPrimitive(primitive).setWeights([0]);
  const node = doc.createNode('landmark').setMesh(mesh), joint = doc.createNode('joint');
  node.setSkin(doc.createSkin().addJoint(joint).setSkeleton(joint));
  const scene = doc.createScene().addChild(node).addChild(joint); doc.getRoot().setDefaultScene(scene);
  const sampler = doc.createAnimationSampler().setInput(doc.createAccessor().setType('SCALAR').setArray(new Float32Array([0, 1])).setBuffer(buffer)).setOutput(doc.createAccessor().setType('VEC3').setArray(new Float32Array([0,0,0,0,0.5,0])).setBuffer(buffer));
  doc.createAnimation('move').addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath('translation').setSampler(sampler));
  await writeFile(file, await (await createIO()).writeBinary(doc));
}

test('presets are geometry-preserving; options and report calculations reject invalid values', () => {
  for (const preset of ['hero', 'standard', 'background']) assert.equal(resolveOptions({ preset }).simplify, null);
  assert.equal(resolveOptions().textureFormat, 'preserve');
  assert.equal(resolveOptions({ preset: 'standard', textureMax: '512' }).textureMax, 512);
  assert.equal(resolveOptions({ simplify: '0.75' }).simplify, 0.75);
  for (const option of [{ preset: 'oops' }, { textureMax: -1 }, { quality: 101 }, { simplify: 1 }, { simplify: 0 }, { textureFormat: 'jpg' }, { overwrite: 'true' }, { unexpected: true }]) assert.throws(() => resolveOptions(option));
  assert.deepEqual(sizeReduction(100, 25), { bytesSaved: 75, percent: 75 });
  assert.equal(sizeReduction(100, 120).bytesSaved, -20);
  assert.throws(() => sizeReduction(0, 1));
  assert.ok(formatReport({ landmark: 'missing', input: { file: 'missing.glb' }, failure: 'not found', warnings: [] }).includes('File: missing.glb'));
  assert.throws(() => parseArguments(['optimize', 'a.glb', 'b.glb', '--quality']));
  assert.throws(() => parseArguments(['inspect', 'a.glb', '--overwrite']));
});
test('path safety: aliases, existing output, missing/invalid input and Treasury protection', async () => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'), alias = path.join(dir, 'alias.glb');
  await writeFile(source, 'placeholder'); await link(source, alias);
  const options = resolveOptions({ reportDir: dir, overwrite: true });
  await assert.rejects(planPaths(source, source, options), /same file/);
  await assert.rejects(planPaths(source, alias, options), /same file/);
  await assert.rejects(planPaths(path.join(dir, 'missing.glb'), alias, options), /not found/);
  await assert.rejects(planPaths(path.join(dir, 'raw.txt'), alias, options), /local .glb/);
  await assert.rejects(planPaths(source, alias, resolveOptions()), /same file/);
  await assert.rejects(planPaths(source, path.join(REPO_ROOT, 'public/models/petra/treasury.glb'), options), /protected/);
  await assert.rejects(planPaths(source, path.join(REPO_ROOT, 'assets-source/petra/output.glb'), options), /assets-source/);
  await assert.rejects(planPaths(source, path.join(dir, 'out.glb'), resolveOptions({ reportDir: path.join(REPO_ROOT, 'public/reports') })), /outside public/);
}));
test('generated fixture preserves animation, skin, morph, texture binding and exact geometry with app decoder', async () => temporary(async (dir) => {
  const source = path.join(dir, 'fixture.glb'), output = path.join(dir, 'optimized.glb');
  await fixture(source);
  const original = await readFile(source), originalDoc = await (await createIO()).readBinary(original);
  const inspection = await inspectAsset(source);
  const cli = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts/asset3d/cli.mjs'), 'inspect', source], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr); assert.ok(cli.stdout.includes('ATHAR 3D ASSET REPORT'));
  assert.equal(inspection.input.triangles, 1); assert.equal(inspection.input.textures[0].width, 16);
  const report = await optimizeAsset(source, output, { reportDir: path.join(dir, 'reports') });
  assert.equal(report.validation.status, 'PASS');
  assert.equal(report.output.animations, 1); assert.equal(report.output.skins, 1); assert.equal(report.output.morphTargets, 1);
  assert.ok(formatReport(report).includes('Validation: PASS'));
  assert.deepEqual(await readFile(source), original);
  const preservedTexture = (d) => d.getRoot().listTextures()[0].getImage();
  assert.deepEqual(preservedTexture(await (await createIO()).readBinary(await readFile(output))), preservedTexture(originalDoc));
  const decoded = await (await createIO(AppDecoder)).readBinary(await readFile(output));
  assert.deepEqual(structure(decoded), structure(originalDoc));
  const positions = (d) => { const a = d.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('POSITION').getArray(); return Array.from({ length: a.length / 3 }, (_, i) => Array.from(a.slice(i * 3, i * 3 + 3))).sort(); };
  assert.deepEqual(positions(decoded), positions(originalDoc));
  const resizeOutput = path.join(dir, 'resized.glb');
  const resized = await optimizeAsset(source, resizeOutput, { textureMax: 8, textureFormat: 'webp', reportDir: path.join(dir, 'reports') });
  assert.equal(resized.output.textures[0].width, 8); assert.equal(resized.output.textures[0].mimeType, 'image/webp');
  await assert.rejects(optimizeAsset(source, output, { reportDir: dir }), /already exists/);
  await optimizeAsset(source, output, { overwrite: true, reportDir: path.join(dir, 'reports') });
  const approved = await readFile(output);
  const bad = path.join(dir, 'bad.glb'); await writeFile(bad, 'invalid GLB');
  await assert.rejects(optimizeAsset(bad, output, { overwrite: true, reportDir: dir }));
  assert.deepEqual(await readFile(output), approved);
  assert.ok((await readdir(dir)).some((file) => file.endsWith('.txt')));
  assert.ok(!(await readdir(dir)).some((file) => file.includes('candidate') || file.endsWith('.lock')));
  const after = await metrics(decoded, approved, output);
  decoded.getRoot().listMeshes()[0].listPrimitives()[0].setMaterial(null);
  assert.throws(() => gate(inspection.input, after, structure(originalDoc), structure(decoded), resolveOptions()), /changed unexpectedly/);
}));



test('explicit simplification reduces a generated grid, while every default preserves its triangles', async () => temporary(async (dir) => {
  const doc = new Document(), buffer = doc.createBuffer(), positions = [], indices = [];
  for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) positions.push(x, y, 0);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const a = y * 9 + x; indices.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); }
  const primitive = doc.createPrimitive().setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer)).setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(indices)).setBuffer(buffer));
  const scene = doc.createScene().addChild(doc.createNode().setMesh(doc.createMesh().addPrimitive(primitive))); doc.getRoot().setDefaultScene(scene);
  const source = path.join(dir, 'grid.glb'); await writeFile(source, await (await createIO()).writeBinary(doc));
  const options = { reportDir: path.join(dir, 'reports') };
  const defaultReport = await optimizeAsset(source, path.join(dir, 'default.glb'), options);
  assert.equal(defaultReport.output.triangles, 128);
  const simplified = await optimizeAsset(source, path.join(dir, 'simplified.glb'), { ...options, simplify: 0.75 });
  assert.ok(simplified.output.triangles > 0 && simplified.output.triangles < 128);
  assert.ok(simplified.warnings.some((warning) => warning.includes('simplification requested')));
}));


// Focused structural safety regressions: no real asset optimization or filesystem outputs.
function structuralFixture() {
  const doc = new Document(), buffer = doc.createBuffer();
  const position = doc.createAccessor().setType('VEC3').setArray(new Float32Array([0,0,0,1,0,0,0,1,0])).setBuffer(buffer);
  const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aCWQAAAAASUVORK5CYII=', 'base64');
  const texture = doc.createTexture('first').setMimeType('image/png').setImage(pixel);
  const otherTexture = doc.createTexture('second').setMimeType('image/png').setImage(pixel);
  const material = doc.createMaterial('first').setBaseColorTexture(texture);
  const otherMaterial = doc.createMaterial('second').setBaseColorTexture(texture);
  const primitive = doc.createPrimitive().setAttribute('POSITION', position).setMaterial(material);
  const mesh = doc.createMesh('first').addPrimitive(primitive);
  const otherMesh = doc.createMesh('second').addPrimitive(doc.createPrimitive().setAttribute('POSITION', position).setMaterial(material));
  const node = doc.createNode('landmark').setMesh(mesh), child = doc.createNode('child');
  node.addChild(child);
  doc.createScene().addChild(node);
  return { doc, node, child, mesh, otherMesh, primitive, material, otherMaterial, texture, otherTexture };
}

const structuralMetrics = { scenes: 1, primitives: 1, vertices: 3, triangles: 1, textures: [] };
function structuralGate(before, after) {
  return gate(structuralMetrics, structuralMetrics, before, after, resolveOptions());
}

test('Royal Tombs matrix serialization passes the transform-only comparison in memory', async () => {
  const { doc, node } = structuralFixture();
  node.setMatrix([0.3662896156311035,-2.0661271018235222e-16,0.9305009245872498,0,3.3306690738754696e-16,-1,-4.996003610813204e-16,0,0.9305009245872498,5.254218428410126e-16,-0.3662896156311035,0,0,0,0,1]);
  const before = structure(doc);
  const io = await createIO();
  const decoded = await io.readJSON(await io.writeJSON(doc));
  const after = structure(decoded);
  assert.notDeepEqual(before.nodes[0].matrix, after.nodes[0].matrix);
  assert.deepEqual(decoded.getRoot().listNodes()[0].getScale(), [1,1,1]);
  assert.deepEqual(compareStructure(before, after), []);
  assert.doesNotThrow(() => structuralGate(before, after));
});

for (const [kind, change] of [
  ['scale', (node) => node.setScale([1.001,1,1])],
  ['translation', (node) => node.setTranslation([0.001,0,0])],
  ['rotation', (node) => node.setRotation([0, Math.sin(0.001/2), 0, Math.cos(0.001/2)])],
]) test(`meaningful node ${kind} change fails with a matrix field diagnostic`, () => {
  const { doc, node } = structuralFixture();
  const before = structure(doc);
  change(node);
  assert.throws(() => structuralGate(before, structure(doc)), /nodes\[0\]\.matrix\[/);
});

test('node hierarchy and scene root changes remain exact', () => {
  const { doc } = structuralFixture();
  const before = structure(doc), after = structuredClone(before);
  after.nodes[0].children = [];
  assert.throws(() => structuralGate(before, after), /nodes\[0\]\.children/);
  const movedRoot = structuredClone(before); movedRoot.scenes[0] = [1];
  assert.ok(compareStructure(before, movedRoot).some((d) => d.path === 'scenes[0][0]'));
});

for (const [binding, change, field] of [
  ['mesh', (f) => f.node.setMesh(f.otherMesh), 'mesh'],
  ['material', (f) => f.primitive.setMaterial(f.otherMaterial), 'material.reference'],
  ['texture', (f) => f.material.setBaseColorTexture(f.otherTexture), 'material.textures'],
]) test(`a different ${binding} reference fails even with otherwise identical semantics`, () => {
  const f = structuralFixture(), before = structure(f.doc);
  change(f);
  const differences = compareStructure(before, structure(f.doc));
  assert.ok(differences.some((d) => d.path.includes(field)));
  assert.throws(() => structuralGate(before, structure(f.doc)), /changed unexpectedly/);
});

test('primitive mode, attributes and morph target structure remain exact', () => {
  const { doc } = structuralFixture(), before = structure(doc);
  for (const change of [
    (p) => { p.mode = 1; },
    (p) => { p.semantics.push('NORMAL'); },
    (p) => { p.targets.push(['POSITION']); },
  ]) {
    const after = structuredClone(before); change(after.nodes[0].primitives[0]);
    assert.throws(() => structuralGate(before, after), /nodes\[0\]\.primitives\[0\]/);
  }
});

test('epsilon is absolute and restricted to immediate finite node transform components', () => {
  assert.equal(NODE_TRANSFORM_EPSILON, 3e-8);
  for (const field of ['matrix', 'translation', 'rotation', 'scale']) {
    const before = { nodes: [{ [field]: [0] }] };
    assert.deepEqual(compareStructure(before, { nodes: [{ [field]: [NODE_TRANSFORM_EPSILON] }] }), []);
    assert.ok(compareStructure(before, { nodes: [{ [field]: [NODE_TRANSFORM_EPSILON * 1.01] }] }).length);
    for (const invalid of [NaN, Infinity, -Infinity]) {
      assert.ok(compareStructure({ nodes: [{ [field]: [invalid] }] }, { nodes: [{ [field]: [invalid] }] }).length);
    }
    assert.ok(compareStructure(before, { nodes: [{ [field]: [0, 0] }] }).length);
    assert.ok(compareStructure(before, { nodes: [{ [field]: ['0'] }] }).length);
    assert.ok(compareStructure(before, { nodes: [{}] }).length);
  }
  assert.ok(compareStructure({ nodes: [{ translation: [1e9] }] }, { nodes: [{ translation: [1e9 + 0.001] }] }).length);
  for (const value of [
    { scenes: [[0]] }, { nodes: [{ weights: [0] }] },
    { nodes: [{ primitives: [{ material: { roughness: 0 } }] }] },
    { animations: [{ numericValue: 0 }] }, { skins: [{ matrices: [0] }] },
  ]) {
    const after = JSON.parse(JSON.stringify(value).replace(/0/g, String(NODE_TRANSFORM_EPSILON / 2)));
    assert.ok(compareStructure(value, after).length, 'non-transform numeric fields must remain exact');
  }
});

test('all structural mismatches include original/rejected values in JSON and text diagnostics', () => {
  const { doc } = structuralFixture(), before = structure(doc), after = structuredClone(before);
  after.nodes[0].matrix[12] = 0.01;
  after.nodes[0].primitives[0].material.roughness = 0.999999999;
  let failure;
  try { structuralGate(before, after); } catch (error) { failure = error; }
  assert.ok(failure);
  assert.deepEqual(failure.structuralDifferences.map((d) => d.path), ['nodes[0].matrix[12]', 'nodes[0].primitives[0].material.roughness']);
  assert.equal(failure.structuralDifferences[0].before, 0);
  assert.equal(failure.structuralDifferences[0].after, 0.01);
  const report = JSON.parse(JSON.stringify({ landmark: 'fixture', input: { file: 'in-memory' }, warnings: [], failure: failure.message, structuralDifferences: failure.structuralDifferences, nodeTransformEpsilon: NODE_TRANSFORM_EPSILON }));
  for (const d of failure.structuralDifferences) {
    assert.ok(formatReport(report).includes(d.path));
    assert.ok(failure.message.includes(d.path));
  }
  assert.ok(formatReport(report).includes('STRUCTURAL MISMATCHES'));
});

const physicalHash = (bytes) => createHash('sha256').update(bytes).digest('hex');
async function failedReport(operation) {
  let failure;
  try { await operation(); } catch (e) { failure = e; }
  assert.ok(failure, 'verification must reject');
  assert.ok(failure.reportPath, failure.message);
  const report = JSON.parse(await readFile(failure.reportPath.replace(/\.txt$/, '.json'), 'utf8'));
  assert.equal(report.validation.status, 'FAIL');
  assert.notEqual(report.publication.status, 'PASS');
  assert.ok(!formatReport(report).includes('Validation: PASS'));
  return { failure, report };
}

test('physical publication records matching intended, staged and final content and provenance', async () => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'), output = path.join(dir, 'hero.candidate.glb');
  await fixture(source);
  const report = await optimizeAsset(source, output, { mode: 'candidate', reportDir: path.join(dir, 'reports') });
  assert.equal(report.publication.status, 'PASS');
  const p = report.provenance;
  assert.equal(p.runId, report.runId);
  assert.equal(p.canonicalInputPath, source);
  assert.equal(p.canonicalOutputPath, output);
  assert.equal(p.inputSHA256, physicalHash(await readFile(source)));
  assert.equal(p.finalPhysicalSHA256, physicalHash(await readFile(output)));
  assert.equal(p.stagingPhysicalSHA256, p.finalPhysicalSHA256);
  assert.deepEqual(p.intendedFingerprint, p.stagingFingerprint);
  assert.deepEqual(p.intendedFingerprint, p.finalFingerprint);
  assert.equal(p.settings.mode, 'candidate');
  const finalDoc = await (await createIO(AppDecoder)).readBinary(await readFile(output));
  assert.equal((await contentFingerprint(finalDoc, await readFile(output))).sha256, p.intendedFingerprint.sha256);
  assert.equal(report.publication.staging.validation.status, 'PASS');
  assert.equal(report.publication.final.validation.status, 'PASS');
  assert.ok(!(await readdir(dir)).some((name) => name.startsWith('.athar-asset3d-')));
}));

test('wrong valid GLB substituted into staging is rejected before publication', async (t) => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'), wrong = path.join(dir, 'wrong.glb'), output = path.join(dir, 'approved.glb');
  await fixture(source); await fixture(wrong);
  const io = await createIO(), other = await io.readBinary(await readFile(wrong));
  other.getRoot().listNodes()[0].setTranslation([5, 0, 0]);
  const wrongBytes = await io.writeBinary(other), previous = Buffer.from('existing approved destination');
  await writeFile(output, previous);
  const originalWrite = fs.writeFile;
  t.mock.method(fs, 'writeFile', async (file, bytes, options) => originalWrite(file, path.basename(file) === 'generated.glb' ? wrongBytes : bytes, options));
  const { failure, report } = await failedReport(() => optimizeAsset(source, output, { overwrite: true, reportDir: path.join(dir, 'reports') }));
  assert.match(failure.message, /Physical output SHA-256 mismatch/);
  assert.equal(report.publication.rollback, undefined);
  assert.deepEqual(await readFile(output), previous);
}));

test('wrong final GLB fails physical verification and restores an existing destination', async (t) => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'), output = path.join(dir, 'approved.glb');
  await fixture(source);
  const io = await createIO(), other = await io.readBinary(await readFile(source));
  other.getRoot().listNodes()[0].setTranslation([4, 0, 0]);
  const wrongBytes = await io.writeBinary(other), previous = await readFile(source);
  await writeFile(output, previous);
  const originalRename = fs.rename;
  let injected = false;
  t.mock.method(fs, 'rename', async (from, to) => {
    await originalRename(from, to);
    if (!injected && path.basename(from) === 'generated.glb') { injected = true; await writeFile(to, wrongBytes); }
  });
  const { failure, report } = await failedReport(() => optimizeAsset(source, output, { overwrite: true, reportDir: path.join(dir, 'reports') }));
  assert.match(failure.message, /Physical output SHA-256 mismatch/);
  assert.equal(report.publication.staging.validation.status, 'PASS');
  assert.equal(report.publication.rollback, 'RESTORED_PREVIOUS');
  assert.deepEqual(await readFile(output), previous);
}));

test('wrong newly published GLB is removed and never reported successful', async (t) => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'), output = path.join(dir, 'new.glb');
  await fixture(source);
  const originalLink = fs.link;
  t.mock.method(fs, 'link', async (from, to) => { await originalLink(from, to); await writeFile(to, await readFile(source)); });
  const { report } = await failedReport(() => optimizeAsset(source, output, { reportDir: path.join(dir, 'reports') }));
  assert.equal(report.publication.rollback, 'REMOVED_UNVERIFIED_OUTPUT');
  await assert.rejects(readFile(output), { code: 'ENOENT' });
}));

test('stale staging bytes cannot be reused; concurrent runs own unique staging paths', async () => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'); await fixture(source);
  const stale = path.join(dir, '.athar-asset3d-stale-run'), staleBytes = Buffer.from('stale wrong asset');
  await fs.mkdir(stale); await writeFile(path.join(stale, 'generated.glb'), staleBytes);
  const reports = await Promise.all(['first', 'second'].map((name) => optimizeAsset(source, path.join(dir, name + '.glb'), { reportDir: path.join(dir, 'reports') })));
  assert.notEqual(reports[0].runId, reports[1].runId);
  assert.notEqual(reports[0].publication.staging.path, reports[1].publication.staging.path);
  for (const report of reports) {
    assert.ok(report.publication.staging.path.includes(report.runId));
    assert.equal(report.publication.status, 'PASS');
    assert.notEqual(report.provenance.finalPhysicalSHA256, physicalHash(staleBytes));
  }
  assert.deepEqual(await readFile(path.join(stale, 'generated.glb')), staleBytes);
}));

test('concurrent runs for the same destination are serialized by the exclusive lock', async () => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'), output = path.join(dir, 'same.glb'); await fixture(source);
  const results = await Promise.allSettled([1,2].map(() => optimizeAsset(source, output, { reportDir: path.join(dir, 'reports') })));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.filter((r) => r.status === 'rejected').length, 1);
  assert.equal(results.find((r) => r.status === 'fulfilled').value.publication.status, 'PASS');
  assert.ok(!(await readdir(dir)).some((name) => name.endsWith('.lock')));
}));

for (const kind of ['geometry', 'texture', 'hierarchy', 'binding']) {
  test(`physical content fingerprint detects ${kind} substitution despite matching counts`, async () => temporary(async (dir) => {
    const source = path.join(dir, 'raw.glb'), wrong = path.join(dir, 'substituted.glb'); await fixture(source);
    const bytes = await readFile(source), io = await createIO(), before = await io.readBinary(bytes);
    const expected = { fingerprint: await contentFingerprint(before, bytes), inputMetrics: await metrics(before, bytes, source), inputStructure: structure(before), options: resolveOptions() };
    const after = await io.readBinary(bytes), root = after.getRoot();
    if (kind === 'geometry') root.listMeshes()[0].listPrimitives()[0].getAttribute('POSITION').getArray()[3] = 0.5;
    if (kind === 'texture') root.listTextures()[0].setImage(await sharp({ create: { width: 16, height: 16, channels: 4, background: '#00ccff' } }).png().toBuffer());
    if (kind === 'hierarchy') { root.listScenes()[0].removeChild(root.listNodes()[1]); root.listNodes()[0].addChild(root.listNodes()[1]); }
    if (kind === 'binding') root.listMeshes()[0].listPrimitives()[0].setMaterial(null);
    const replacement = await io.writeBinary(after);
    const afterFingerprint = await contentFingerprint(await io.readBinary(replacement), replacement);
    assert.notEqual(afterFingerprint.sha256, expected.fingerprint.sha256);
    assert.equal(afterFingerprint.content.counts.vertices, expected.fingerprint.content.counts.vertices);
    assert.equal(afterFingerprint.content.counts.triangles, expected.fingerprint.content.counts.triangles);
    assert.equal(afterFingerprint.content.counts.textures.length, expected.fingerprint.content.counts.textures.length);
    await writeFile(wrong, replacement);
    // Deliberately match the substituted byte hash: semantic verification must still reject.
    expected.sha256 = physicalHash(replacement);
    await assert.rejects(verifyPhysicalOutput(wrong, expected), kind === 'geometry' || kind === 'texture' ? /content fingerprint mismatch/ : /changed unexpectedly/);
  }));
}

test('candidate mode is explicit, cannot overwrite RAW, and is parsed by CLI', async () => temporary(async (dir) => {
  const source = path.join(dir, 'raw.glb'); await fixture(source);
  const options = resolveOptions({ mode: 'candidate', reportDir: dir });
  const candidate = path.join(REPO_ROOT, 'assets-source/petra/synthetic.candidate-90.glb');
  assert.equal((await planPaths(source, candidate, options)).output, candidate);
  await assert.rejects(planPaths(source, path.join(REPO_ROOT, 'assets-source/petra/synthetic.raw.glb'), options), /candidate/);
  await assert.rejects(planPaths(source, source, { ...options, overwrite: true }), /same file/);
  assert.throws(() => resolveOptions({ mode: 'invalid' }));
  assert.equal(parseArguments(['optimize', source, candidate, '--mode', 'candidate']).options.mode, 'candidate');
}));

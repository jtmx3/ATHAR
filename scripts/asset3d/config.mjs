import { lstat, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PRESETS = Object.freeze({
  hero: Object.freeze({ textureMax: 4096, textureFormat: 'preserve', quality: 95 }),
  standard: Object.freeze({ textureMax: 2048, textureFormat: 'webp', quality: 90 }),
  background: Object.freeze({ textureMax: 1024, textureFormat: 'webp', quality: 80 }),
});

export function resolveOptions(raw = {}) {
  const allowed = new Set(['preset', 'textureMax', 'textureFormat', 'quality', 'simplify', 'simplifyError', 'overwrite', 'reportDir', 'mode']);
  for (const key of Object.keys(raw)) if (!allowed.has(key)) throw new Error(`Unknown option: ${key}`);
  const preset = raw.preset ?? 'hero';
  if (!Object.hasOwn(PRESETS, preset)) throw new Error('Preset must be hero, standard or background.');
  const options = { preset, ...PRESETS[preset], simplify: null, simplifyError: 0.001, overwrite: false, mode: 'output', reportDir: path.join(REPO_ROOT, 'asset-reports/3d'), ...raw };
  for (const key of ['textureMax', 'quality', 'simplifyError']) options[key] = Number(options[key]);
  if (!Number.isInteger(options.textureMax) || options.textureMax < 0 || options.textureMax > 16384) throw new Error('Texture max must be an integer from 0 (no resizing) to 16384.');
  if (!['preserve', 'webp', 'png'].includes(options.textureFormat)) throw new Error('Texture format must be preserve, webp or png.');
  if (!Number.isInteger(options.quality) || options.quality < 1 || options.quality > 100) throw new Error('Quality must be an integer from 1 to 100.');
  if (!Number.isFinite(options.simplifyError) || options.simplifyError <= 0 || options.simplifyError > 1) throw new Error('Simplification error must be greater than 0 and at most 1.');
  if (options.simplify !== null) {
    options.simplify = Number(options.simplify);
    if (!Number.isFinite(options.simplify) || options.simplify <= 0 || options.simplify >= 1) throw new Error('Simplification ratio must be greater than 0 and less than 1.');
  }
  if (!['output', 'candidate'].includes(options.mode)) throw new Error('Mode must be output or candidate.');
  if (typeof options.overwrite !== 'boolean') throw new Error('Overwrite must be a boolean.');
  if (typeof options.reportDir !== 'string' || !options.reportDir.trim()) throw new Error('Report directory cannot be empty.');
  return options;
}

const key = (p) => process.platform === 'win32' ? p.toLowerCase() : p;
export const samePath = (a, b) => key(path.resolve(a)) === key(path.resolve(b));
export function isInside(child, parent) {
  const relative = path.relative(key(parent), key(child));
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

/** Resolve existing ancestor junctions/symlinks, including when the output does not yet exist. */
export async function canonicalPath(file) {
  let current = path.resolve(file);
  const suffix = [];
  for (;;) {
    try { return path.join(await realpath(current), ...suffix.reverse()); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      const parent = path.dirname(current);
      if (parent === current) throw error;
      suffix.push(path.basename(current)); current = parent;
    }
  }
}

export async function inputPath(file) {
  if (typeof file !== 'string' || path.extname(file).toLowerCase() !== '.glb') throw new Error('Input must be a local .glb file.');
  const resolved = await canonicalPath(file);
  let info;
  try { info = await stat(resolved); } catch (error) { if (error.code === 'ENOENT') throw new Error(`Input not found: ${file}`); throw error; }
  if (!info.isFile() || !info.size) throw new Error('Input must be a non-empty regular GLB file.');
  return resolved;
}

async function sameFile(a, b) {
  if (samePath(a, b)) return true;
  try { const [left, right] = await Promise.all([stat(a), stat(b)]); return left.dev === right.dev && left.ino !== 0 && left.ino === right.ino; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

export async function planPaths(input, output, options) {
  const source = await inputPath(input);
  if (typeof output !== 'string' || path.extname(output).toLowerCase() !== '.glb') throw new Error('Output must be a separate .glb file.');
  const destination = await canonicalPath(output);
  if (await sameFile(source, destination)) throw new Error('Input and output resolve to the same file. Source assets cannot be overwritten.');
  const treasury = await canonicalPath(path.join(REPO_ROOT, 'public/models/petra/treasury.glb'));
  if (await sameFile(source, treasury) || await sameFile(destination, treasury)) throw new Error('The approved Treasury asset is protected: inspection only, no optimization or replacement.');
  const candidateName = /\.candidate(?:-[a-z0-9]+)*\.glb$/i.test(path.basename(destination));
  if (options.mode === 'candidate' && !candidateName) throw new Error('Candidate mode requires a .candidate[-label].glb output name.');
  if (isInside(destination, await canonicalPath(path.join(REPO_ROOT, 'assets-source'))) && !(options.mode === 'candidate' && candidateName)) throw new Error('Outputs in assets-source require explicit candidate mode and a candidate filename.');
  try {
    const outputInfo = await lstat(path.resolve(output));
    if (outputInfo.isSymbolicLink() || !outputInfo.isFile()) throw new Error('Output must not be a symlink or directory.');
    if (!options.overwrite) throw new Error('Output already exists. Review it first; use --overwrite to replace it only after validation.');
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const reports = await canonicalPath(options.reportDir);
  if (isInside(reports, await canonicalPath(path.join(REPO_ROOT, 'public')))) throw new Error('Reports must be stored outside public/.');
  return { input: source, output: destination, reports };
}

export function sizeReduction(inputBytes, outputBytes) {
  if (!Number.isFinite(inputBytes) || inputBytes <= 0 || !Number.isFinite(outputBytes) || outputBytes < 0) throw new Error('Invalid report file sizes.');
  return { bytesSaved: inputBytes - outputBytes, percent: (1 - outputBytes / inputBytes) * 100 };
}
export const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MiB (${bytes.toLocaleString('en-US')} bytes)`;

export function formatReport(report) {
  const block = (title, asset) => asset.bytes === undefined ? [title, 'File: ' + asset.file, 'Inspection unavailable: run stopped before metrics could be collected.'].join('\n') : [title, `File: ${asset.file}`, `Size: ${formatSize(asset.bytes)}`, `Scenes: ${asset.scenes}; meshes: ${asset.meshes}; primitives: ${asset.primitives}`, `Vertices: ${asset.vertices} (sum of primitive POSITION accessor counts, not unique scene vertices)`, `Triangles: ${asset.triangles} (mesh definitions, not instances); non-triangle primitives: ${asset.nonTriangles}`, `Materials: ${asset.materials}; textures: ${asset.textures.length}`, `Texture dimensions: ${asset.textures.map((t) => `${t.name || '(unnamed)'} ${t.width ?? '?'}x${t.height ?? '?'} ${t.mimeType}`).join('; ') || 'none'}`, `Largest texture edge: ${asset.largestTextureEdge ?? 'unknown'}`, `Animations: ${asset.animations}; channels: ${asset.animationChannels}; skins: ${asset.skins}; skinned nodes: ${asset.skinnedNodes}; morph targets: ${asset.morphTargets}`, `Extensions used: ${asset.extensionsUsed.join(', ') || 'none'}`, `Extensions required: ${asset.extensionsRequired.join(', ') || 'none'}`].join('\n');
  const lines = ['ATHAR 3D ASSET REPORT', `Landmark: ${report.landmark}`, '', block('INPUT', report.input)];
  if (report.output && report.reduction && report.validation) lines.push('', 'OPTIMIZATION', `Preset: ${report.options.preset}`, `Texture max: ${report.options.textureMax || 'unchanged'}; format: ${report.options.textureFormat}; quality: ${report.options.quality}`, `Geometry simplification: ${report.options.simplify ?? 'disabled'}; error limit: ${report.options.simplifyError}`, 'Mesh optimization: vertex/index reorder + lossless Meshopt compression (version 0; no quantization or lossy filters)', '', block('OUTPUT', report.output), `Reduction: ${report.reduction.percent.toFixed(2)}% (${report.reduction.bytesSaved} bytes saved)`, `Validation: ${report.validation.status}`, `Structural differences: ${report.differences.join('; ') || 'none'}`, `Khronos errors (compressed / decoded): ${report.validation.compressed.issues.numErrors} / ${report.validation.decoded.issues.numErrors}`);
  if (report.failure) lines.push('', `Validation: FAIL — ${report.failure}`, `Publication status: ${report.publication?.status ?? 'NOT_PUBLISHED'}; rollback: ${report.publication?.rollback ?? 'not needed'}`);
  if (report.provenance) lines.push('', 'PHYSICAL OUTPUT PROVENANCE', JSON.stringify(report.provenance, null, 2), `Publication: ${report.publication.status}`);
  if (report.structuralDifferences?.length) lines.push('', 'STRUCTURAL MISMATCHES', `Node transform absolute epsilon: ${report.nodeTransformEpsilon}`, ...report.structuralDifferences.map((d) => `${d.path}: ${JSON.stringify(d.before)} -> ${JSON.stringify(d.after)} (${d.reason})`));
  lines.push('', 'WARNINGS', ...(report.warnings.length ? report.warnings : ['None reported.']), '', 'Technical validation does not approve production use. License/provenance, visual, integration and performance reviews remain required. Geographic alignment is a separate review.');
  return lines.join('\n') + '\n';
}




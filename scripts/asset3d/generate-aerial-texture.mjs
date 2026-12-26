import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = path.join(REPO_ROOT, "public/textures");
const OUT_FILE = path.join(OUT_DIR, "petra-aerial-topdown.webp");

const SIZE = 2048;

function hash2(x, y, seed = 1) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 0xffffffff;
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function valueNoise(x, y, seed = 1) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = fade(x - xi);
  const v = fade(y - yi);
  return lerp(
    lerp(hash2(xi, yi, seed), hash2(xi + 1, yi, seed), u),
    lerp(hash2(xi, yi + 1, seed), hash2(xi + 1, yi + 1, seed), u),
    v,
  );
}

function fbm(x, y, octaves = 5, seed = 1) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x * freq, y * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function ridged(x, y, octaves = 5, seed = 7) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let w = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(valueNoise(x * freq, y * freq, seed + i * 47) * 2 - 1);
    n = n * n * w;
    w = clamp(n * 1.9, 0.25, 1);
    sum += n * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

/** Distance from point (u, v) to the winding main Petra canyon wadi centerline. */
function wadiCenterDist(u, v) {
  // Subtle S-curve wadi floor running diagonally through the valley basin
  const center = 0.5 + 0.14 * Math.sin(u * Math.PI * 1.65 - 0.5) + 0.05 * Math.cos(u * Math.PI * 3.4);
  const branchA = Math.abs(u - (0.48 + 0.11 * Math.sin(v * Math.PI * 2.1 + 0.4)));
  const main = Math.abs(v - center);
  return Math.min(main, branchA * 1.15);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const height = new Float32Array(SIZE * SIZE);
  const rgb = Buffer.allocUnsafe(SIZE * SIZE * 3);

  // First pass: synthesize realistic satellite elevation map (wadi basin + rose escarpments + strata)
  for (let y = 0; y < SIZE; y++) {
    const v = y / SIZE;
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE;
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.5) * 2;
      const radial = Math.hypot(dx, dy);

      const wx = fbm(u * 5.2, v * 5.2, 4, 13) * 0.12;
      const wz = fbm(u * 5.2 + 3.7, v * 5.2 + 8.1, 4, 29) * 0.12;
      const macro = fbm((u + wx) * 3.6, (v + wz) * 3.6, 5, 41);
      const ridge = ridged((u + wx * 0.8) * 6.8, (v + wz * 0.8) * 6.8, 5, 7);
      const detail = fbm(u * 26, v * 26, 3, 97);

      const wadi = wadiCenterDist(u + wx * 0.25, v + wz * 0.25);
      const floorMask = clamp((wadi - 0.065) / 0.18, 0, 1);
      const outerMassif = clamp((radial - 0.28) / 0.58, 0, 1);

      let h = (ridge * 0.64 + macro * 0.36) * (0.35 + outerMassif * 0.65) * floorMask;
      h += (detail - 0.5) * 0.065;

      // Subtle terraced sedimentary plateaus typical of Umm Ishrin sandstone
      if (h > 0.16) {
        const levels = 8.0;
        const t = Math.floor(h * levels) / levels;
        const f = h * levels - Math.floor(h * levels);
        h = lerp(h, t + (f * f * (3 - 2 * f)) / levels, 0.22);
      }

      height[y * SIZE + x] = clamp(h, 0, 1);
    }
  }

  // Second pass: orthophoto coloration + directional hillshade from late-afternoon sun (-0.65, 0.45)
  const sunX = -0.68;
  const sunY = 0.48;
  const sunZ = 0.55;
  const sunLen = Math.hypot(sunX, sunY, sunZ);
  const lx = sunX / sunLen;
  const ly = sunY / sunLen;
  const lz = sunZ / sunLen;

  for (let y = 0; y < SIZE; y++) {
    const v = y / SIZE;
    const ym = y > 0 ? y - 1 : 0;
    const yp = y < SIZE - 1 ? y + 1 : SIZE - 1;
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE;
      const xm = x > 0 ? x - 1 : 0;
      const xp = x < SIZE - 1 ? x + 1 : SIZE - 1;
      const p = y * SIZE + x;
      const h = height[p];

      // Slope gradient for realistic satellite relief shading
      const gx = (height[y * SIZE + xp] - height[y * SIZE + xm]) * 68;
      const gy = (height[yp * SIZE + x] - height[ym * SIZE + x]) * 68;
      const invN = 1 / Math.hypot(gx, gy, 1);
      const nx = -gx * invN;
      const ny = -gy * invN;
      const nz = invN;
      const slope = 1 - nz;

      const ndotl = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
      const shade = 0.54 + ndotl * 0.58;

      const micro = fbm(u * 42, v * 42, 3, 131);
      const speck = valueNoise(u * 130, v * 130, 173);
      const strata = Math.sin(h * 34 + fbm(u * 10, v * 10, 3, 71) * 4.5) * 0.5 + 0.5;
      const wadi = wadiCenterDist(u, v);

      // Authentic Petra satellite palette: pale golden wadi sand, dusty rose scree, deep rust sandstone, cream caps
      let r = 208; let g = 179; let b = 148; // valley floor sand

      // Blend scree / alluvial fans
      const screeBlend = clamp(h * 2.4 + slope * 0.7, 0, 1);
      r = lerp(r, 179, screeBlend);
      g = lerp(g, 121, screeBlend);
      b = lerp(b, 92, screeBlend);

      // Rose & iron-oxide sedimentary ridges
      const rockBlend = clamp((slope - 0.08) / 0.36 + (h - 0.16) * 1.15, 0, 1);
      const bandR = lerp(128, 198, strata);
      const bandG = lerp(67, 132, strata);
      const bandB = lerp(54, 96, strata);
      r = lerp(r, bandR, rockBlend * 0.85);
      g = lerp(g, bandG, rockBlend * 0.85);
      b = lerp(b, bandB, rockBlend * 0.85);

      // Sun-bleached limestone/sandstone high plateau caps
      const capBlend = clamp((h - 0.52) / 0.25, 0, 1) * (1 - slope * 0.7);
      r = lerp(r, 214, capBlend * 0.55);
      g = lerp(g, 186, capBlend * 0.55);
      b = lerp(b, 156, capBlend * 0.55);

      // Faint worn ancient trail along wadi floor (adds immediate realism from overhead!)
      if (wadi < 0.016 && h < 0.15) {
        const trailFade = 1 - wadi / 0.016;
        r = lerp(r, 228, trailFade * 0.42);
        g = lerp(g, 206, trailFade * 0.42);
        b = lerp(b, 178, trailFade * 0.42);
      }

      // Sparse dry olive/tamarisk desert shrub clusters along lower wadi edges (satellite realism)
      if (wadi > 0.018 && wadi < 0.09 && h < 0.14 && speck > 0.84 && micro > 0.52) {
        r = lerp(r, 102, 0.45);
        g = lerp(g, 99, 0.45);
        b = lerp(b, 70, 0.45);
      }

      // Subtle micro-grain & rock crevice AO
      const grain = 0.92 + micro * 0.12 + (speck - 0.5) * 0.06;
      const ao = clamp(1.0 - slope * 0.22, 0.72, 1.0);
      const mult = shade * grain * ao;

      const idx = p * 3;
      rgb[idx] = Math.round(clamp(r * mult, 0, 255));
      rgb[idx + 1] = Math.round(clamp(g * mult, 0, 255));
      rgb[idx + 2] = Math.round(clamp(b * mult, 0, 255));
    }
  }

  const info = await sharp(rgb, { raw: { width: SIZE, height: SIZE, channels: 3 } })
    .webp({ quality: 86, effort: 5 })
    .toFile(OUT_FILE);

  console.log(`Generated ${path.relative(REPO_ROOT, OUT_FILE)}: ${SIZE}x${SIZE}, ${(info.size / 1024).toFixed(1)} KiB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

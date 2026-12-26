import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTTextureWebP } from "@gltf-transform/extensions";
import sharp from "sharp";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = path.join(REPO_ROOT, "public/models/petra");

/* ------------------------------------------------------ Deterministic Math */

function hash2(x, y, seed = 1) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 0xffffffff;
}

function hash3(x, y, z, seed = 1) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 0xffffffff;
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function valueNoise2D(x, y, period = 0, seed = 1) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = fade(xf);
  const v = fade(yf);
  const wrap = (n) => (period > 0 ? ((n % period) + period) % period : n);
  const x0 = wrap(xi);
  const x1 = wrap(xi + 1);
  const y0 = wrap(yi);
  const y1 = wrap(yi + 1);
  const n00 = hash2(x0, y0, seed);
  const n10 = hash2(x1, y0, seed);
  const n01 = hash2(x0, y1, seed);
  const n11 = hash2(x1, y1, seed);
  return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}

function fbm2D(x, y, octaves = 5, period = 0, seed = 1) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, y * freq, period > 0 ? period * freq : 0, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function valueNoise3D(x, y, z, seed = 1) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const n000 = hash3(xi, yi, zi, seed);
  const n100 = hash3(xi + 1, yi, zi, seed);
  const n010 = hash3(xi, yi + 1, zi, seed);
  const n110 = hash3(xi + 1, yi + 1, zi, seed);
  const n001 = hash3(xi, yi, zi + 1, seed);
  const n101 = hash3(xi + 1, yi, zi + 1, seed);
  const n011 = hash3(xi, yi + 1, zi + 1, seed);
  const n111 = hash3(xi + 1, yi + 1, zi + 1, seed);
  const x00 = lerp(n000, n100, u);
  const x10 = lerp(n010, n110, u);
  const x01 = lerp(n001, n101, u);
  const x11 = lerp(n011, n111, u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}

function fbm3D(x, y, z, octaves = 4, seed = 1) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise3D(x * freq, y * freq, z * freq, seed + i * 17) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/* ------------------------------------------- Procedural 1024px WebP PBR Maps */

function heightToNormalBytes(height, size, strength) {
  const out = Buffer.alloc(size * size * 3);
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Sobel gradient
      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);
      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);
      const idx = (y * size + x) * 3;
      out[idx] = Math.round(clamp((-dx * invLen * 0.5 + 0.5) * 255, 0, 255));
      out[idx + 1] = Math.round(clamp((-dy * invLen * 0.5 + 0.5) * 255, 0, 255));
      out[idx + 2] = Math.round(clamp((dz * invLen * 0.5 + 0.5) * 255, 0, 255));
    }
  }
  return out;
}

async function encodeWebp(rgbBuffer, size, quality = 86) {
  return new Uint8Array(
    await sharp(rgbBuffer, { raw: { width: size, height: size, channels: 3 } })
      .webp({ quality, effort: 4 })
      .toBuffer(),
  );
}

function rgbMix(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

async function generateSandstoneCliffPBR(size = 512) {
  const albedo = Buffer.alloc(size * size * 3);
  const mr = Buffer.alloc(size * size * 3);
  const height = new Float32Array(size * size);

  const stops = [
    [136, 70, 56],   // deep Petra rose-iron
    [186, 108, 82],  // terracotta rose
    [206, 146, 108], // warm ochre sandstone
    [164, 86, 66],   // burnt sienna
    [224, 184, 146], // pale cream band
    [152, 78, 60],   // dark rose band
  ];

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = fbm2D(u * 6, v * 6, 4, 6, 11) * 0.12;
      const fine = fbm2D(u * 24, v * 24, 4, 24, 37);
      const micro = fbm2D(u * 48, v * 48, 2, 48, 73);

      const strataPos = (v * 5.0 + warp + Math.sin(u * Math.PI * 2 * 2) * 0.03) * stops.length;
      const idx0 = ((Math.floor(strataPos) % stops.length) + stops.length) % stops.length;
      const idx1 = (idx0 + 1) % stops.length;
      const frac = strataPos - Math.floor(strataPos);
      const smoothFrac = frac * frac * (3 - 2 * frac);
      let col = rgbMix(stops[idx0], stops[idx1], smoothFrac);

      // Natural sandstone mineral grain without dark squiggly crack outlines
      const grain = (fine - 0.5) * 28 + (micro - 0.5) * 14;
      const r = clamp(col[0] + grain, 0, 255);
      const g = clamp(col[1] + grain * 0.9, 0, 255);
      const b = clamp(col[2] + grain * 0.82, 0, 255);

      const p = y * size + x;
      albedo[p * 3] = Math.round(r);
      albedo[p * 3 + 1] = Math.round(g);
      albedo[p * 3 + 2] = Math.round(b);

      const h = fine * 0.58 + micro * 0.2 + (Math.sin(strataPos * Math.PI * 0.5) * 0.14 + 0.14);
      height[p] = h;

      // Roughness in green channel (0.82–0.98 matte stone), metallic=0 in blue
      const rough = clamp(0.82 + (1 - fine) * 0.14, 0.78, 0.98);
      mr[p * 3] = 255;
      mr[p * 3 + 1] = Math.round(rough * 255);
      mr[p * 3 + 2] = 0;
    }
  }

  return {
    albedo: await encodeWebp(albedo, size, 88),
    normal: await encodeWebp(heightToNormalBytes(height, size, 3.8), size, 86),
    mr: await encodeWebp(mr, size, 82),
  };
}

async function generateAshlarStonePBR(size = 512) {
  const albedo = Buffer.alloc(size * size * 3);
  const mr = Buffer.alloc(size * size * 3);
  const height = new Float32Array(size * size);

  const courses = 8;
  const blocksPerRow = 4;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rowF = v * courses;
    const row = Math.floor(rowF);
    const rv = rowF - row;
    const stagger = (row % 2) * 0.5;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const colF = u * blocksPerRow + stagger;
      const col = Math.floor(colF) % blocksPerRow;
      const ru = colF - Math.floor(colF);

      const edgeU = Math.min(ru, 1 - ru);
      const edgeV = Math.min(rv, 1 - rv);
      const mortar = Math.max(
        edgeU < 0.028 ? 1 - edgeU / 0.028 : 0,
        edgeV < 0.048 ? 1 - edgeV / 0.048 : 0,
      );
      const bevel = Math.min(1, Math.min(edgeU / 0.075, edgeV / 0.11));

      const blockTint = hash2(col, row, 91);
      const fine = fbm2D(u * 20, v * 20, 4, 20, 121);
      const strata = Math.sin((v * 9 + blockTint * 2 + fine * 0.4) * Math.PI) * 0.5 + 0.5;

      let base = rgbMix([192, 134, 98], [218, 174, 136], blockTint * 0.55 + strata * 0.45);
      // Warm dusty rose variation
      base = rgbMix(base, [168, 98, 78], fbm2D(u * 8, v * 8, 3, 8, 55) * 0.35);

      const grain = (fine - 0.5) * 26;
      const mColor = [132, 92, 70];
      const r = clamp(lerp(base[0] + grain, mColor[0], mortar * 0.72), 0, 255);
      const g = clamp(lerp(base[1] + grain * 0.9, mColor[1], mortar * 0.72), 0, 255);
      const b = clamp(lerp(base[2] + grain * 0.85, mColor[2], mortar * 0.72), 0, 255);

      const p = y * size + x;
      albedo[p * 3] = Math.round(r);
      albedo[p * 3 + 1] = Math.round(g);
      albedo[p * 3 + 2] = Math.round(b);
      height[p] = (0.35 + 0.55 * bevel + 0.18 * fine) * (1 - mortar * 0.65);

      const rough = clamp(0.76 + (1 - fine) * 0.16 + mortar * 0.1, 0.72, 0.98);
      mr[p * 3] = 255;
      mr[p * 3 + 1] = Math.round(rough * 255);
      mr[p * 3 + 2] = 0;
    }
  }

  return {
    albedo: await encodeWebp(albedo, size, 88),
    normal: await encodeWebp(heightToNormalBytes(height, size, 3.2), size, 86),
    mr: await encodeWebp(mr, size, 82),
  };
}

async function generateFlagstonePBR(size = 512) {
  const albedo = Buffer.alloc(size * size * 3);
  const mr = Buffer.alloc(size * size * 3);
  const height = new Float32Array(size * size);

  const cells = 6;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Voronoi-ish worn flagstone slabs
      let d1 = 9;
      let d2 = 9;
      let cellSeed = 0;
      const gx = u * cells;
      const gy = v * cells;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const cx = ((ix + ox) % cells + cells) % cells;
          const cy = ((iy + oy) % cells + cells) % cells;
          const px = ix + ox + 0.2 + hash2(cx, cy, 201) * 0.6;
          const py = iy + oy + 0.2 + hash2(cx, cy, 202) * 0.6;
          const d = Math.hypot(gx - px, gy - py);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            cellSeed = hash2(cx, cy, 203);
          } else if (d < d2) {
            d2 = d;
          }
        }
      }
      const gap = d2 - d1;
      const sandSeam = gap < 0.08 ? 1 - gap / 0.08 : 0;
      const fine = fbm2D(u * 22, v * 22, 4, 22, 211);
      const stone = rgbMix([184, 148, 120], [212, 184, 152], cellSeed * 0.6 + fine * 0.4);
      const sand = [194, 158, 124];
      const col = rgbMix(stone, sand, sandSeam * 0.85);
      const dustDark = 1 - sandSeam * 0.28;

      const p = y * size + x;
      albedo[p * 3] = Math.round(clamp((col[0] + (fine - 0.5) * 20) * dustDark, 0, 255));
      albedo[p * 3 + 1] = Math.round(clamp((col[1] + (fine - 0.5) * 18) * dustDark, 0, 255));
      albedo[p * 3 + 2] = Math.round(clamp((col[2] + (fine - 0.5) * 16) * dustDark, 0, 255));
      height[p] = (0.55 + fine * 0.25 + cellSeed * 0.15) * (1 - sandSeam * 0.55);

      const rough = clamp(0.68 + sandSeam * 0.25 + (1 - fine) * 0.1, 0.62, 0.96);
      mr[p * 3] = 255;
      mr[p * 3 + 1] = Math.round(rough * 255);
      mr[p * 3 + 2] = 0;
    }
  }

  return {
    albedo: await encodeWebp(albedo, size, 88),
    normal: await encodeWebp(heightToNormalBytes(height, size, 3.0), size, 86),
    mr: await encodeWebp(mr, size, 82),
  };
}

async function generateGlassPBR(size = 256) {
  const albedo = Buffer.alloc(size * size * 3);
  const mr = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mullion = x % 64 < 4 || y % 128 < 4;
      const p = y * size + x;
      if (mullion) {
        albedo[p * 3] = 58;
        albedo[p * 3 + 1] = 44;
        albedo[p * 3 + 2] = 36;
        mr[p * 3] = 255;
        mr[p * 3 + 1] = 115;
        mr[p * 3 + 2] = 180;
      } else {
        const tint = (y / size) * 24;
        albedo[p * 3] = Math.round(48 + tint * 0.8);
        albedo[p * 3 + 1] = Math.round(62 + tint * 0.9);
        albedo[p * 3 + 2] = Math.round(74 + tint);
        mr[p * 3] = 255;
        mr[p * 3 + 1] = 38;  // sleek glass roughness ~0.15
        mr[p * 3 + 2] = 60;  // slight metallic tint
      }
    }
  }
  return {
    albedo: await encodeWebp(albedo, size, 90),
    mr: await encodeWebp(mr, size, 85),
  };
}

/* ------------------------------------------------------ Mesh Builder Helper */

class MeshBuilder {
  constructor() {
    this.pos = [];
    this.norm = [];
    this.uv = [];
    this.col = [];
    this.idx = [];
  }

  vertex(x, y, z, nx, ny, nz, u, v, r = 1, g = 1, b = 1) {
    const i = this.pos.length / 3;
    this.pos.push(x, y, z);
    this.norm.push(nx, ny, nz);
    this.uv.push(u, v);
    this.col.push(r, g, b);
    return i;
  }

  tri(a, b, c) {
    this.idx.push(a, b, c);
  }

  quad(a, b, c, d) {
    this.idx.push(a, b, c, a, c, d);
  }

  recomputeNormals() {
    const n = new Float32Array(this.pos.length);
    for (let i = 0; i < this.idx.length; i += 3) {
      const ia = this.idx[i] * 3;
      const ib = this.idx[i + 1] * 3;
      const ic = this.idx[i + 2] * 3;
      const ax = this.pos[ia], ay = this.pos[ia + 1], az = this.pos[ia + 2];
      const e1x = this.pos[ib] - ax, e1y = this.pos[ib + 1] - ay, e1z = this.pos[ib + 2] - az;
      const e2x = this.pos[ic] - ax, e2y = this.pos[ic + 1] - ay, e2z = this.pos[ic + 2] - az;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      n[ia] += nx; n[ia + 1] += ny; n[ia + 2] += nz;
      n[ib] += nx; n[ib + 1] += ny; n[ib + 2] += nz;
      n[ic] += nx; n[ic + 1] += ny; n[ic + 2] += nz;
    }
    for (let i = 0; i < n.length; i += 3) {
      const len = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
      this.norm[i] = n[i] / len;
      this.norm[i + 1] = n[i + 1] / len;
      this.norm[i + 2] = n[i + 2] / len;
    }
  }

  /** Axis-aligned box with optional yaw rotation, per-face UVs, and vertical AO gradient. */
  addBox(cx, cy, cz, sx, sy, sz, opts = {}) {
    const { yaw = 0, uvScale = 0.5, aoBottom = 0.72, aoTop = 1.0, tint = [1, 1, 1], segs = 1 } = opts;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const xform = (lx, ly, lz) => [
      cx + lx * cos + lz * sin,
      cy + ly,
      cz - lx * sin + lz * cos,
    ];
    const rotN = (nx, ny, nz) => [nx * cos + nz * sin, ny, -nx * sin + nz * cos];
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;

    const faces = [
      // +Z front
      { n: [0, 0, 1], uVec: [1, 0, 0], vVec: [0, 1, 0], p0: [-hx, -hy, hz], uw: sx, vh: sy },
      // -Z back
      { n: [0, 0, -1], uVec: [-1, 0, 0], vVec: [0, 1, 0], p0: [hx, -hy, -hz], uw: sx, vh: sy },
      // +X right
      { n: [1, 0, 0], uVec: [0, 0, -1], vVec: [0, 1, 0], p0: [hx, -hy, hz], uw: sz, vh: sy },
      // -X left
      { n: [-1, 0, 0], uVec: [0, 0, 1], vVec: [0, 1, 0], p0: [-hx, -hy, -hz], uw: sz, vh: sy },
      // +Y top
      { n: [0, 1, 0], uVec: [1, 0, 0], vVec: [0, 0, -1], p0: [-hx, hy, hz], uw: sx, vh: sz },
      // -Y bottom
      { n: [0, -1, 0], uVec: [1, 0, 0], vVec: [0, 0, 1], p0: [-hx, -hy, -hz], uw: sx, vh: sz },
    ];

    for (const f of faces) {
      const [rnx, rny, rnz] = rotN(...f.n);
      const base = this.pos.length / 3;
      for (let j = 0; j <= segs; j++) {
        const tv = j / segs;
        for (let i = 0; i <= segs; i++) {
          const tu = i / segs;
          const lx = f.p0[0] + f.uVec[0] * tu * f.uw + f.vVec[0] * tv * f.vh;
          const ly = f.p0[1] + f.uVec[1] * tu * f.uw + f.vVec[1] * tv * f.vh;
          const lz = f.p0[2] + f.uVec[2] * tu * f.uw + f.vVec[2] * tv * f.vh;
          const [wx, wy, wz] = xform(lx, ly, lz);
          const aoT = clamp((ly + hy) / Math.max(0.001, sy), 0, 1);
          const ao = lerp(aoBottom, aoTop, aoT);
          this.vertex(wx, wy, wz, rnx, rny, rnz, tu * f.uw * uvScale, tv * f.vh * uvScale, tint[0] * ao, tint[1] * ao, tint[2] * ao);
        }
      }
      const stride = segs + 1;
      for (let j = 0; j < segs; j++) {
        for (let i = 0; i < segs; i++) {
          const a = base + j * stride + i;
          const b = a + 1;
          const c = a + stride + 1;
          const d = a + stride;
          this.quad(a, b, c, d);
        }
      }
    }
  }

  /** Frustum / cylinder with outward CCW winding, optional fluting & UV tiling. */
  addCylinder(cx, baseY, cz, rBottom, rTop, height, radialSegs = 20, opts = {}) {
    const { flutes = 0, fluteDepth = 0, aoBottom = 0.72, aoTop = 1.0, tint = [1, 1, 1], capTop = true, capBottom = false, uvScale = 0.5 } = opts;
    const base = this.pos.length / 3;
    const slopeY = (rBottom - rTop) / Math.max(0.001, height);
    for (let ring = 0; ring <= 1; ring++) {
      const y = baseY + ring * height;
      const rBase = lerp(rBottom, rTop, ring);
      const ao = lerp(aoBottom, aoTop, ring);
      for (let i = 0; i <= radialSegs; i++) {
        const t = i / radialSegs;
        const angle = t * Math.PI * 2;
        const fluteOffset = flutes > 0 ? Math.cos(angle * flutes) * fluteDepth : 0;
        const r = Math.max(0.01, rBase + fluteOffset);
        const nx = Math.cos(angle);
        const nz = Math.sin(angle);
        const len = Math.hypot(nx, slopeY, nz);
        this.vertex(
          cx + nx * r, y, cz + nz * r,
          nx / len, slopeY / len, nz / len,
          t * Math.PI * (rBottom + rTop) * uvScale, ring * height * uvScale,
          tint[0] * ao, tint[1] * ao, tint[2] * ao,
        );
      }
    }
    const stride = radialSegs + 1;
    for (let i = 0; i < radialSegs; i++) {
      const a = base + i;
      const b = base + i + 1;
      const c = base + stride + i + 1;
      const d = base + stride + i;
      this.quad(a, d, c, b);
    }
    if (capTop) {
      const center = this.vertex(cx, baseY + height, cz, 0, 1, 0, 0.5, 0.5, tint[0] * aoTop, tint[1] * aoTop, tint[2] * aoTop);
      const ringStart = this.pos.length / 3;
      for (let i = 0; i <= radialSegs; i++) {
        const angle = (i / radialSegs) * Math.PI * 2;
        this.vertex(
          cx + Math.cos(angle) * rTop, baseY + height, cz + Math.sin(angle) * rTop,
          0, 1, 0, 0.5 + Math.cos(angle) * 0.5, 0.5 + Math.sin(angle) * 0.5,
          tint[0] * aoTop, tint[1] * aoTop, tint[2] * aoTop,
        );
      }
      for (let i = 0; i < radialSegs; i++) {
        this.tri(center, ringStart + i + 1, ringStart + i);
      }
    }
    if (capBottom) {
      const center = this.vertex(cx, baseY, cz, 0, -1, 0, 0.5, 0.5, tint[0] * aoBottom, tint[1] * aoBottom, tint[2] * aoBottom);
      const ringStart = this.pos.length / 3;
      for (let i = 0; i <= radialSegs; i++) {
        const angle = (i / radialSegs) * Math.PI * 2;
        this.vertex(
          cx + Math.cos(angle) * rBottom, baseY, cz + Math.sin(angle) * rBottom,
          0, -1, 0, 0.5 + Math.cos(angle) * 0.5, 0.5 + Math.sin(angle) * 0.5,
          tint[0] * aoBottom, tint[1] * aoBottom, tint[2] * aoBottom,
        );
      }
      for (let i = 0; i < radialSegs; i++) {
        this.tri(center, ringStart + i, ringStart + i + 1);
      }
    }
  }

  /** Sculpted organic sandstone rock boulder using FBM-displaced subdivided sphere. */
  addBoulder(cx, cy, cz, rx, ry, rz, seed = 1, tint = [1, 1, 1]) {
    const latSegs = 10;
    const lonSegs = 14;
    const base = this.pos.length / 3;
    for (let j = 0; j <= latSegs; j++) {
      const v = j / latSegs;
      const phi = v * Math.PI;
      for (let i = 0; i <= lonSegs; i++) {
        const u = i / lonSegs;
        const theta = u * Math.PI * 2;
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);
        const n = fbm3D(dx * 1.9 + seed, dy * 1.9 + seed * 0.7, dz * 1.9, 4, seed);
        const strata = Math.sin(dy * 7 + n * 3) * 0.06;
        const disp = 0.72 + n * 0.45 + strata;
        // Slightly flatten bottom so rock sits solidly on ground
        const squashY = dy < -0.2 ? dy * 0.65 : dy;
        const px = cx + dx * rx * disp;
        const py = cy + squashY * ry * disp;
        const pz = cz + dz * rz * disp;
        const ao = lerp(0.62, 1.0, clamp((dy + 1) * 0.5, 0, 1));
        this.vertex(px, py, pz, dx, dy, dz, u * 1.6, v * 1.2, tint[0] * ao, tint[1] * ao, tint[2] * ao);
      }
    }
    const stride = lonSegs + 1;
    for (let j = 0; j < latSegs; j++) {
      for (let i = 0; i < lonSegs; i++) {
        const a = base + j * stride + i;
        const b = a + 1;
        const c = a + stride + 1;
        const d = a + stride;
        this.quad(a, b, c, d);
      }
    }
  }

  /** Build a rock-cut cliff mound/slab with FBM displacement on top & sides. */
  addRockMass(cx, baseY, cz, sx, sy, sz, seed = 1, segsX = 16, segsY = 12, segsZ = 10, tint = [1, 1, 1], taper = 0.22) {
    const startVert = this.pos.length / 3;
    const startIdx = this.idx.length;
    this.addBox(0, sy / 2, 0, sx, sy, sz, { segs: Math.max(segsX, segsY, segsZ), uvScale: 0.22, aoBottom: 0.58, aoTop: 1.0, tint });
    for (let i = startVert; i < this.pos.length / 3; i++) {
      let x = this.pos[i * 3];
      let y = this.pos[i * 3 + 1];
      let z = this.pos[i * 3 + 2];
      const hNorm = clamp(y / Math.max(0.001, sy), 0, 1);
      // Taper inward toward top like natural eroded sandstone cliff
      const tScale = lerp(1.0, 1.0 - taper, hNorm * hNorm);
      x *= tScale;
      z *= tScale;
      // Preserve flat grounded bottom
      if (y > 0.04) {
        const n1 = fbm3D(x * 0.45 + seed, y * 0.45, z * 0.45 + seed * 0.5, 4, seed) - 0.5;
        const strata = Math.sin(y * 1.45 + n1 * 3.0) * 0.14;
        const amp = (0.35 + hNorm * 0.65) * Math.min(sx, sz) * 0.14;
        x += (n1 * 2.2 + strata) * amp;
        z += (n1 * 2.2 + strata) * amp;
        y += n1 * Math.min(sy * 0.25, 0.85) * hNorm;
        y = Math.max(0.0, y);
      }
      this.pos[i * 3] = cx + x;
      this.pos[i * 3 + 1] = baseY + y;
      this.pos[i * 3 + 2] = cz + z;
    }
    // Recompute normals only for newly added triangles
    const temp = new Float32Array(this.pos.length);
    for (let i = startIdx; i < this.idx.length; i += 3) {
      const ia = this.idx[i] * 3;
      const ib = this.idx[i + 1] * 3;
      const ic = this.idx[i + 2] * 3;
      const ax = this.pos[ia], ay = this.pos[ia + 1], az = this.pos[ia + 2];
      const e1x = this.pos[ib] - ax, e1y = this.pos[ib + 1] - ay, e1z = this.pos[ib + 2] - az;
      const e2x = this.pos[ic] - ax, e2y = this.pos[ic + 1] - ay, e2z = this.pos[ic + 2] - az;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      temp[ia] += nx; temp[ia + 1] += ny; temp[ia + 2] += nz;
      temp[ib] += nx; temp[ib + 1] += ny; temp[ib + 2] += nz;
      temp[ic] += nx; temp[ic + 1] += ny; temp[ic + 2] += nz;
    }
    for (let i = startVert; i < this.pos.length / 3; i++) {
      const k = i * 3;
      const len = Math.hypot(temp[k], temp[k + 1], temp[k + 2]);
      if (len > 1e-6) {
        this.norm[k] = temp[k] / len;
        this.norm[k + 1] = temp[k + 1] / len;
        this.norm[k + 2] = temp[k + 2] / len;
      } else {
        this.norm[k] = 0;
        this.norm[k + 1] = 1;
        this.norm[k + 2] = 0;
      }
    }
  }

  /** Extruded semi-circular arch block (like Temenos gate or votive niche). */
  addArch(cx, baseY, cz, outerW, innerR, totalH, depth, archSegs = 14, tint = [1, 1, 1]) {
    const hw = outerW / 2;
    const hz = depth / 2;
    const springY = baseY + totalH - innerR - (totalH - innerR) * 0.28;
    const topY = baseY + totalH;
    // Left & right piers up to arch springing
    const pierW = hw - innerR;
    this.addBox(cx - innerR - pierW / 2, baseY + (springY - baseY) / 2, cz, pierW, springY - baseY, depth, { aoBottom: 0.68, aoTop: 0.96, tint });
    this.addBox(cx + innerR + pierW / 2, baseY + (springY - baseY) / 2, cz, pierW, springY - baseY, depth, { aoBottom: 0.68, aoTop: 0.96, tint });
    // Voussoir arch ring + spandrel
    for (let i = 0; i < archSegs; i++) {
      const a0 = (i / archSegs) * Math.PI;
      const a1 = ((i + 1) / archSegs) * Math.PI;
      const ix0 = cx + Math.cos(a0) * innerR;
      const iy0 = springY + Math.sin(a0) * innerR;
      const ix1 = cx + Math.cos(a1) * innerR;
      const iy1 = springY + Math.sin(a1) * innerR;
      const ox0 = clamp(cx + Math.cos(a0) * (innerR * 1.38), cx - hw, cx + hw);
      const ox1 = clamp(cx + Math.cos(a1) * (innerR * 1.38), cx - hw, cx + hw);
      // Front face
      const f0 = this.vertex(ix0, iy0, cz + hz, 0, 0, 1, i / archSegs, 0.2, tint[0] * 0.9, tint[1] * 0.9, tint[2] * 0.9);
      const f1 = this.vertex(ix1, iy1, cz + hz, 0, 0, 1, (i + 1) / archSegs, 0.2, tint[0] * 0.9, tint[1] * 0.9, tint[2] * 0.9);
      const f2 = this.vertex(ox1, topY, cz + hz, 0, 0, 1, (i + 1) / archSegs, 1, tint[0], tint[1], tint[2]);
      const f3 = this.vertex(ox0, topY, cz + hz, 0, 0, 1, i / archSegs, 1, tint[0], tint[1], tint[2]);
      this.quad(f0, f3, f2, f1);
      // Back face
      const b0 = this.vertex(ix0, iy0, cz - hz, 0, 0, -1, i / archSegs, 0.2, tint[0] * 0.88, tint[1] * 0.88, tint[2] * 0.88);
      const b1 = this.vertex(ix1, iy1, cz - hz, 0, 0, -1, (i + 1) / archSegs, 0.2, tint[0] * 0.88, tint[1] * 0.88, tint[2] * 0.88);
      const b2 = this.vertex(ox1, topY, cz - hz, 0, 0, -1, (i + 1) / archSegs, 1, tint[0] * 0.96, tint[1] * 0.96, tint[2] * 0.96);
      const b3 = this.vertex(ox0, topY, cz - hz, 0, 0, -1, i / archSegs, 1, tint[0] * 0.96, tint[1] * 0.96, tint[2] * 0.96);
      this.quad(b0, b1, b2, b3);
      // Underside soffit (darkened AO)
      const am = (a0 + a1) * 0.5;
      const snx = -Math.cos(am), sny = -Math.sin(am);
      const s0 = this.vertex(ix0, iy0, cz + hz, snx, sny, 0, 0, i / archSegs, tint[0] * 0.65, tint[1] * 0.65, tint[2] * 0.65);
      const s1 = this.vertex(ix1, iy1, cz + hz, snx, sny, 0, 0, (i + 1) / archSegs, tint[0] * 0.65, tint[1] * 0.65, tint[2] * 0.65);
      const s2 = this.vertex(ix1, iy1, cz - hz, snx, sny, 0, 1, (i + 1) / archSegs, tint[0] * 0.65, tint[1] * 0.65, tint[2] * 0.65);
      const s3 = this.vertex(ix0, iy0, cz - hz, snx, sny, 0, 1, i / archSegs, tint[0] * 0.65, tint[1] * 0.65, tint[2] * 0.65);
      this.quad(s0, s1, s2, s3);
    }
    // Top cap
    this.addBox(cx, topY + 0.14, cz, outerW + 0.16, 0.28, depth + 0.14, { aoBottom: 0.85, aoTop: 1.0, tint });
  }

  /** Four-sided tapered pyramid/obelisk (`nefesh`). */
  addObelisk(cx, baseY, cz, baseW, topW, height, capH, tint = [1, 1, 1]) {
    const hb = baseW / 2;
    const ht = topW / 2;
    const corners = [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ];
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = corners[i];
      const [x1, z1] = corners[(i + 1) % 4];
      const a = this.vertex(cx + x0 * hb, baseY, cz + z0 * hb, 0, 0, 1, 0, 0, tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8);
      const b = this.vertex(cx + x1 * hb, baseY, cz + z1 * hb, 0, 0, 1, 1, 0, tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8);
      const c = this.vertex(cx + x1 * ht, baseY + height, cz + z1 * ht, 0, 0, 1, 0.8, 1, tint[0], tint[1], tint[2]);
      const d = this.vertex(cx + x0 * ht, baseY + height, cz + z0 * ht, 0, 0, 1, 0.2, 1, tint[0], tint[1], tint[2]);
      // Fix face normal directly
      const e1x = this.pos[b * 3] - this.pos[a * 3];
      const e1y = this.pos[b * 3 + 1] - this.pos[a * 3 + 1];
      const e1z = this.pos[b * 3 + 2] - this.pos[a * 3 + 2];
      const e2x = this.pos[d * 3] - this.pos[a * 3];
      const e2y = this.pos[d * 3 + 1] - this.pos[a * 3 + 1];
      const e2z = this.pos[d * 3 + 2] - this.pos[a * 3 + 2];
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const len = Math.hypot(nx, ny, nz) || 1;
      for (const v of [a, b, c, d]) {
        this.norm[v * 3] = nx / len;
        this.norm[v * 3 + 1] = ny / len;
        this.norm[v * 3 + 2] = nz / len;
      }
      this.quad(a, b, c, d);
      // Pyramidion cap
      const p0 = this.vertex(cx + x0 * ht, baseY + height, cz + z0 * ht, 0, 1, 0, 0, 0, tint[0], tint[1], tint[2]);
      const p1 = this.vertex(cx + x1 * ht, baseY + height, cz + z1 * ht, 0, 1, 0, 1, 0, tint[0], tint[1], tint[2]);
      const pt = this.vertex(cx, baseY + height + capH, cz, 0, 1, 0, 0.5, 1, tint[0] * 1.02, tint[1] * 1.02, tint[2] * 1.02);
      const pe1x = this.pos[p1 * 3] - this.pos[p0 * 3];
      const pe1z = this.pos[p1 * 3 + 2] - this.pos[p0 * 3 + 2];
      const pe2x = this.pos[pt * 3] - this.pos[p0 * 3];
      const pe2y = this.pos[pt * 3 + 1] - this.pos[p0 * 3 + 1];
      const pe2z = this.pos[pt * 3 + 2] - this.pos[p0 * 3 + 2];
      const pnx = -pe1z * pe2y;
      const pny = pe1z * pe2x - pe1x * pe2z;
      const pnz = pe1x * pe2y;
      const plen = Math.hypot(pnx, pny, pnz) || 1;
      for (const v of [p0, p1, pt]) {
        this.norm[v * 3] = pnx / plen;
        this.norm[v * 3 + 1] = pny / plen;
        this.norm[v * 3 + 2] = pnz / plen;
      }
      this.tri(p0, p1, pt);
    }
  }
}

/* ----------------------------------------------------- GLB Document Builder */

async function createBaseDoc(pbr) {
  const doc = new Document();
  doc.getRoot().getAsset().generator = "ATHAR Procedural Petra Landmark Generator v1";
  doc.getRoot().getAsset().extras = {
    source: "Generated procedurally by ATHAR (scripts/asset3d/generate-petra-landmarks.mjs)",
    license: "MIT / Original ATHAR architectural geometry",
    representation: "architectural-3d-reconstruction",
  };
  doc.createExtension(EXTTextureWebP).setRequired(true);

  const makeTex = (bytes, name) =>
    doc.createTexture(name).setImage(bytes).setMimeType("image/webp");

  const cliffTex = {
    a: makeTex(pbr.cliff.albedo, "cliff_albedo"),
    n: makeTex(pbr.cliff.normal, "cliff_normal"),
    mr: makeTex(pbr.cliff.mr, "cliff_mr"),
  };
  const ashlarTex = {
    a: makeTex(pbr.ashlar.albedo, "ashlar_albedo"),
    n: makeTex(pbr.ashlar.normal, "ashlar_normal"),
    mr: makeTex(pbr.ashlar.mr, "ashlar_mr"),
  };
  const flagTex = {
    a: makeTex(pbr.flag.albedo, "flag_albedo"),
    n: makeTex(pbr.flag.normal, "flag_normal"),
    mr: makeTex(pbr.flag.mr, "flag_mr"),
  };
  const glassTex = {
    a: makeTex(pbr.glass.albedo, "glass_albedo"),
    mr: makeTex(pbr.glass.mr, "glass_mr"),
  };

  const matCliff = doc.createMaterial("PetraSandstoneCliff")
    .setBaseColorTexture(cliffTex.a)
    .setNormalTexture(cliffTex.n)
    .setNormalScale(1.1)
    .setMetallicRoughnessTexture(cliffTex.mr)
    .setMetallicFactor(0)
    .setRoughnessFactor(1);

  const matAshlar = doc.createMaterial("NabataeanAshlar")
    .setBaseColorTexture(ashlarTex.a)
    .setNormalTexture(ashlarTex.n)
    .setNormalScale(0.95)
    .setMetallicRoughnessTexture(ashlarTex.mr)
    .setMetallicFactor(0)
    .setRoughnessFactor(1);

  const matFlag = doc.createMaterial("RomanFlagstone")
    .setBaseColorTexture(flagTex.a)
    .setNormalTexture(flagTex.n)
    .setNormalScale(0.85)
    .setMetallicRoughnessTexture(flagTex.mr)
    .setMetallicFactor(0)
    .setRoughnessFactor(1);

  const matDarkRecess = doc.createMaterial("RecessedInteriorShadow")
    .setBaseColorFactor([0.07, 0.04, 0.035, 1])
    .setRoughnessFactor(0.98)
    .setMetallicFactor(0);

  const matGlass = doc.createMaterial("MuseumBronzeGlass")
    .setBaseColorTexture(glassTex.a)
    .setMetallicRoughnessTexture(glassTex.mr)
    .setMetallicFactor(1)
    .setRoughnessFactor(1);

  const buffer = doc.createBuffer("geometry");
  const scene = doc.createScene("PetraLandmarkScene");
  return { doc, buffer, scene, mats: { cliff: matCliff, ashlar: matAshlar, flag: matFlag, dark: matDarkRecess, glass: matGlass } };
}

function attachMesh(doc, buffer, scene, name, builder, material) {
  if (!builder.idx.length) return;
  for (let i = 0; i < builder.norm.length; i += 3) {
    const len = Math.hypot(builder.norm[i], builder.norm[i + 1], builder.norm[i + 2]);
    if (len > 1e-6 && Number.isFinite(len)) {
      builder.norm[i] /= len;
      builder.norm[i + 1] /= len;
      builder.norm[i + 2] /= len;
    } else {
      builder.norm[i] = 0;
      builder.norm[i + 1] = 1;
      builder.norm[i + 2] = 0;
    }
  }
  for (let i = 0; i < builder.col.length; i++) {
    builder.col[i] = clamp(builder.col[i], 0, 1);
  }
  const posAcc = doc.createAccessor(`${name}_pos`).setType("VEC3").setArray(new Float32Array(builder.pos)).setBuffer(buffer);
  const normAcc = doc.createAccessor(`${name}_norm`).setType("VEC3").setArray(new Float32Array(builder.norm)).setBuffer(buffer);
  const uvAcc = doc.createAccessor(`${name}_uv`).setType("VEC2").setArray(new Float32Array(builder.uv)).setBuffer(buffer);
  const colAcc = doc.createAccessor(`${name}_col`).setType("VEC3").setArray(new Float32Array(builder.col)).setBuffer(buffer);
  const idxAcc = doc.createAccessor(`${name}_idx`).setType("SCALAR").setArray(new Uint32Array(builder.idx)).setBuffer(buffer);

  const prim = doc.createPrimitive()
    .setAttribute("POSITION", posAcc)
    .setAttribute("NORMAL", normAcc)
    .setAttribute("TEXCOORD_0", uvAcc)
    .setAttribute("COLOR_0", colAcc)
    .setIndices(idxAcc)
    .setMaterial(material);

  const mesh = doc.createMesh(name).addPrimitive(prim);
  const node = doc.createNode(name).setMesh(mesh);
  scene.addChild(node);
}

/* ----------------------------------------------------- 6 Monument Generators */

/** 1. Siq: dramatic curving sandstone canyon gorge with Roman flagstones & Nabataean water channels. */
async function buildSiq(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const cliff = new MeshBuilder();
  const flag = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const dark = new MeshBuilder();

  const len = 14;
  const segs = 28;
  const wallH = 6.2;

  const curveX = (z) => Math.sin(z * 0.34) * 1.45;
  const halfWidth = (z) => 1.35 + Math.sin(z * 0.5 + 0.8) * 0.25;

  // Paved curving Roman flagstone floor
  const floorBase = flag.pos.length / 3;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = lerp(-len / 2, len / 2, t);
    const cx = curveX(z);
    const hw = halfWidth(z) + 0.35;
    flag.vertex(cx - hw, 0.08, z, 0, 1, 0, 0, t * 4, 0.85, 0.82, 0.78);
    flag.vertex(cx + hw, 0.08, z, 0, 1, 0, 1, t * 4, 0.85, 0.82, 0.78);
  }
  for (let i = 0; i < segs; i++) {
    const a = floorBase + i * 2;
    flag.quad(a, a + 2, a + 3, a + 1);
  }

  // Twin solid sculpted sandstone gorge walls curving smoothly along the flagstone path
  for (const side of [-1, 1]) {
    const blocks = 6;
    for (let b = 0; b < blocks; b++) {
      const t = (b + 0.5) / blocks;
      const z = lerp(-len * 0.42, len * 0.42, t);
      const cx = curveX(z);
      const hw = halfWidth(z);
      const endDrop = 0.72 + 0.34 * Math.sin(t * Math.PI);
      const blockH = wallH * endDrop;
      const blockW = 3.1 + (b % 2) * 0.45;
      const blockL = (len / blocks) * 1.38;
      // Solid overlapping rock mass seated cleanly outside the paved corridor (no detached ribbons)
      cliff.addRockMass(
        cx + side * (hw + blockW * 0.44),
        0,
        z,
        blockW,
        blockH,
        blockL,
        (side > 0 ? 120 : 160) + b * 7,
        12,
        10,
        10,
        [0.97, 0.92, 0.88],
        0.24,
      );
    }

    // Carved Nabataean water channel ledge running along base
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5) / 10;
      const z = lerp(-len * 0.44, len * 0.44, t);
      const x = curveX(z) + side * (halfWidth(z) - 0.12);
      ashlar.addBox(x, 0.42, z, 0.24, 0.22, len / 10.6, { aoBottom: 0.72, aoTop: 0.98 });
    }
  }

  // Carved arched votive betyl niche on left cliff wall
  const nicheZ = -0.6;
  const nicheX = curveX(nicheZ) - halfWidth(nicheZ) + 0.22;
  ashlar.addBox(nicheX, 1.55, nicheZ, 0.35, 1.25, 0.88, { aoBottom: 0.75, aoTop: 1 });
  dark.addBox(nicheX + 0.14, 1.5, nicheZ, 0.12, 0.88, 0.46);
  ashlar.addBox(nicheX + 0.18, 1.38, nicheZ, 0.14, 0.55, 0.22, { aoBottom: 0.82, aoTop: 1 });

  // Scattered scree boulders along gorge margins
  for (let i = 0; i < 14; i++) {
    const t = hash2(i, 1, 77);
    const z = lerp(-len * 0.44, len * 0.44, t);
    const side = i % 2 === 0 ? -1 : 1;
    const x = curveX(z) + side * (halfWidth(z) - 0.22);
    const s = 0.2 + hash2(i, 2, 77) * 0.3;
    cliff.addBoulder(x, s * 0.35, z, s * 1.2, s * 0.7, s, 300 + i, [0.95, 0.9, 0.86]);
  }

  cliff.recomputeNormals();
  attachMesh(doc, buffer, scene, "SiqCliffWalls", cliff, mats.cliff);
  attachMesh(doc, buffer, scene, "SiqFlagstonePath", flag, mats.flag);
  attachMesh(doc, buffer, scene, "SiqWaterChannelsAndNiche", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "SiqVotiveRecess", dark, mats.dark);
  return doc;
}

/** 2. Obelisk Tomb & Bab as-Siq Triclinium: two-level carved cliff facade with 4 pyramidal obelisks. */
async function buildObeliskTomb(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const cliff = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const dark = new MeshBuilder();

  // Sculpted sandstone cliff backing
  cliff.addRockMass(0, 0, -1.7, 10.5, 9.8, 3.8, 211, 18, 14, 10, [0.96, 0.91, 0.87], 0.22);
  cliff.addRockMass(-4.6, 0, -0.6, 2.8, 7.6, 3.0, 223, 10, 10, 10, [0.94, 0.89, 0.84], 0.3);
  cliff.addRockMass(4.6, 0, -0.6, 2.8, 7.4, 3.0, 229, 10, 10, 10, [0.94, 0.89, 0.84], 0.3);

  // Foreground bedrock & entrance steps
  cliff.addRockMass(0, 0, 1.4, 7.6, 0.38, 2.8, 233, 14, 3, 8, [0.98, 0.93, 0.88], 0.08);
  for (let s = 0; s < 3; s++) {
    ashlar.addBox(0, 0.22 + s * 0.14, 1.15 - s * 0.28, 3.6 - s * 0.25, 0.14, 0.38, { aoBottom: 0.72, aoTop: 1 });
  }

  // LOWER REGISTER — Bab as-Siq Triclinium
  ashlar.addBox(0, 1.95, 0.0, 6.2, 3.2, 0.75, { aoBottom: 0.68, aoTop: 0.98 });
  // Six engaged half-columns
  for (const cx of [-2.45, -1.5, -0.78, 0.78, 1.5, 2.45]) {
    ashlar.addCylinder(cx, 0.55, 0.35, 0.24, 0.2, 2.6, 16, { flutes: 8, fluteDepth: 0.015 });
    ashlar.addBox(cx, 0.45, 0.35, 0.56, 0.2, 0.56);
    ashlar.addBox(cx, 3.22, 0.35, 0.58, 0.22, 0.58);
  }
  // Recessed dark chamber portal
  dark.addBox(0, 1.5, 0.34, 1.05, 1.9, 0.28);
  // Entablature & broken pediment
  ashlar.addBox(0, 3.55, 0.26, 6.65, 0.45, 0.95);
  ashlar.addBox(0, 3.92, 0.32, 6.85, 0.22, 1.08);

  // Horizontal ledge separating Triclinium and Obelisk Tomb
  ashlar.addBox(0, 4.35, 0.12, 6.9, 0.48, 1.35, { aoBottom: 0.78, aoTop: 1.0 });

  // UPPER REGISTER — Four Iconic Pyramidal Obelisks (Nefesh) flanking central niche
  const obeliskX = [-2.35, -1.02, 1.02, 2.35];
  for (const ox of obeliskX) {
    ashlar.addBox(ox, 4.9, 0.1, 0.92, 0.65, 0.92);
    ashlar.addObelisk(ox, 5.22, 0.1, 0.82, 0.32, 2.35, 0.85, [1.0, 0.96, 0.92]);
  }
  // Central tomb statue niche
  ashlar.addBox(0, 5.85, -0.02, 1.22, 2.55, 0.65);
  dark.addBox(0, 5.75, 0.28, 0.68, 1.75, 0.2);
  ashlar.addBox(0, 7.25, 0.18, 1.45, 0.28, 0.72);
  // Small sculpted funerary relief figure inside niche
  ashlar.addCylinder(0, 4.9, 0.26, 0.2, 0.16, 1.15, 12);

  // Side boulders
  cliff.addBoulder(-3.2, 0.3, 1.5, 0.65, 0.4, 0.55, 241);
  cliff.addBoulder(3.3, 0.25, 1.3, 0.52, 0.35, 0.48, 247);

  attachMesh(doc, buffer, scene, "ObeliskCliffMassif", cliff, mats.cliff);
  attachMesh(doc, buffer, scene, "ObeliskCarvedFacade", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "ObeliskPortals", dark, mats.dark);
  return doc;
}

/** 3. Djinn Blocks (Sahrij): three monumental freestanding Nabataean carved cube towers on bedrock. */
async function buildDjinnBlocks(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const cliff = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const dark = new MeshBuilder();

  // Sculpted bedrock terrace
  cliff.addRockMass(0, 0, 0, 12.2, 0.85, 8.2, 307, 18, 4, 14, [0.96, 0.91, 0.86], 0.14);

  const blocks = [
    { x: -3.1, z: -0.6, w: 2.35, h: 4.15, d: 2.25, yaw: 0.12 },
    { x: 0.4, z: 0.55, w: 2.55, h: 4.85, d: 2.45, yaw: -0.06 },
    { x: 3.45, z: -0.95, w: 2.15, h: 3.55, d: 2.05, yaw: 0.24 },
  ];

  for (const b of blocks) {
    const by = 0.68;
    // Stepped base plinth
    ashlar.addBox(b.x, by + 0.2, b.z, b.w + 0.36, 0.4, b.d + 0.36, { yaw: b.yaw, aoBottom: 0.64, aoTop: 0.94 });
    // Main carved tower shaft (segmented slightly eroded look)
    ashlar.addBox(b.x, by + 0.4 + (b.h - 1.1) / 2, b.z, b.w, b.h - 1.1, b.d, { yaw: b.yaw, segs: 3, aoBottom: 0.72, aoTop: 1.0 });
    // Corner pilasters relief bands
    ashlar.addBox(b.x, by + b.h - 0.66, b.z, b.w + 0.14, 0.18, b.d + 0.14, { yaw: b.yaw });
    // Projecting Egyptian cavetto cornice
    ashlar.addBox(b.x, by + b.h - 0.45, b.z, b.w + 0.42, 0.28, b.d + 0.42, { yaw: b.yaw });
    // Crow-step merlon crown
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const dx = sx * (b.w * 0.32);
        const dz = sz * (b.d * 0.32);
        const rx = dx * Math.cos(b.yaw) + dz * Math.sin(b.yaw);
        const rz = -dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw);
        ashlar.addBox(b.x + rx, by + b.h - 0.12, b.z + rz, b.w * 0.28, 0.36, b.d * 0.28, { yaw: b.yaw });
        ashlar.addBox(b.x + rx, by + b.h + 0.14, b.z + rz, b.w * 0.16, 0.2, b.d * 0.16, { yaw: b.yaw });
      }
    }
    // Small recessed shaft opening on one face
    const ox = Math.sin(b.yaw) * (b.d / 2);
    const oz = Math.cos(b.yaw) * (b.d / 2);
    dark.addBox(b.x + ox, by + 1.0, b.z + oz, 0.42, 0.78, 0.16, { yaw: b.yaw });
  }

  // Scattered scree boulders
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + 0.2;
    const rad = 3.2 + hash2(i, 5, 311) * 2.3;
    const s = 0.25 + hash2(i, 6, 311) * 0.45;
    cliff.addBoulder(Math.cos(angle) * rad, 0.7 + s * 0.2, Math.sin(angle) * rad * 0.72, s * 1.25, s * 0.7, s, 400 + i);
  }

  attachMesh(doc, buffer, scene, "DjinnBedrock", cliff, mats.cliff);
  attachMesh(doc, buffer, scene, "DjinnTowers", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "DjinnRecesses", dark, mats.dark);
  return doc;
}

/** 4. High Place of Sacrifice: rugged mountain-top sanctuary, rock-cut stairs, altar & twin sacred obelisks. */
async function buildHighPlace(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const cliff = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const flag = new MeshBuilder();
  const dark = new MeshBuilder();

  // Rugged summit mountain plateau
  cliff.addRockMass(0, 0, 0, 12.6, 3.2, 10.2, 503, 20, 12, 16, [0.95, 0.89, 0.84], 0.2);
  // Higher crag ridge on the back for the twin obelisks
  cliff.addRockMass(0, 2.2, -3.1, 8.8, 2.2, 3.6, 509, 14, 8, 10, [0.92, 0.86, 0.82], 0.28);

  const summitY = 3.05;
  // Sunken rectangular ceremonial courtyard pavement
  flag.addBox(0, summitY, 0.45, 5.8, 0.14, 4.2, { aoBottom: 0.78, aoTop: 1 });
  // Low carved rock-cut perimeter benches (triclinium ledges)
  ashlar.addBox(-3.15, summitY + 0.25, 0.45, 0.55, 0.44, 4.5);
  ashlar.addBox(3.15, summitY + 0.25, 0.45, 0.55, 0.44, 4.5);
  ashlar.addBox(0, summitY + 0.25, 2.7, 6.2, 0.44, 0.5);

  // Raised sacrificial altar block with libation basin & circular drainage trough
  ashlar.addBox(-0.6, summitY + 0.5, 0.0, 1.85, 0.9, 1.35, { aoBottom: 0.72, aoTop: 1 });
  ashlar.addBox(-0.6, summitY + 1.0, 0.0, 1.55, 0.18, 1.05);
  dark.addBox(-0.6, summitY + 1.08, 0.0, 0.78, 0.06, 0.54);
  // Circular libation altar table beside it
  ashlar.addCylinder(1.35, summitY + 0.08, 0.25, 0.78, 0.72, 0.62, 22);
  dark.addCylinder(1.35, summitY + 0.68, 0.25, 0.48, 0.48, 0.04, 20);

  // Rock-cut ceremonial staircase climbing up the front face
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const sy = lerp(0.18, summitY - 0.08, t);
    const sz = lerp(4.7, 2.75, t);
    ashlar.addBox(0, sy, sz, 1.9, 0.34, 0.42, { aoBottom: 0.72, aoTop: 1 });
  }

  // Twin sacred Nabataean obelisk pillars rising above the summit ridge
  ashlar.addObelisk(-1.65, 4.15, -3.0, 0.85, 0.38, 3.6, 0.8, [1.0, 0.95, 0.9]);
  ashlar.addObelisk(1.65, 4.15, -3.0, 0.82, 0.36, 3.35, 0.75, [1.0, 0.95, 0.9]);

  // Scree rocks around mountain slopes
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const s = 0.4 + hash2(i, 3, 521) * 0.45;
    cliff.addBoulder(Math.cos(a) * 5.2, 0.5 + hash2(i, 4, 521) * 0.8, Math.sin(a) * 4.1, s * 1.3, s * 0.8, s, 600 + i);
  }

  attachMesh(doc, buffer, scene, "HighPlaceSummit", cliff, mats.cliff);
  attachMesh(doc, buffer, scene, "HighPlaceCourtyard", flag, mats.flag);
  attachMesh(doc, buffer, scene, "HighPlaceAltarAndObelisks", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "HighPlaceBasins", dark, mats.dark);
  return doc;
}

/** 5. Colonnaded Street: flagstone Roman boulevard, fluted columns, broken drums & triple-bay Temenos Arch. */
async function buildColonnadedStreet(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const flag = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const cliff = new MeshBuilder();

  // Wide paved flagstone boulevard + stepped sidewalks
  flag.addBox(0, 0.14, 0, 12.8, 0.28, 5.2, { uvScale: 0.4, aoBottom: 0.76, aoTop: 1 });
  ashlar.addBox(0, 0.34, -2.05, 12.6, 0.22, 1.35, { aoBottom: 0.72, aoTop: 1 });
  ashlar.addBox(0, 0.34, 2.05, 12.6, 0.22, 1.35, { aoBottom: 0.72, aoTop: 1 });

  // Twin rows of fluted sandstone columns (mix of full standing + broken archaeological drums)
  const colPositions = [-4.9, -3.5, -2.1, -0.7, 0.7, 2.1];
  const heightsBack = [3.1, 3.1, 3.1, 1.95, 3.1, 1.45];
  const heightsFront = [1.25, 3.1, 3.1, 2.45, 0.9, 3.1];

  for (let i = 0; i < colPositions.length; i++) {
    const cx = colPositions[i];
    // Back row
    const hb = heightsBack[i];
    ashlar.addBox(cx, 0.56, -2.0, 0.62, 0.22, 0.62);
    ashlar.addCylinder(cx, 0.67, -2.0, 0.24, 0.21, hb, 18, { flutes: 10, fluteDepth: 0.015 });
    if (hb >= 3.0) {
      ashlar.addBox(cx, 0.67 + hb + 0.11, -2.0, 0.62, 0.22, 0.62);
    }
    // Front row
    const hf = heightsFront[i];
    ashlar.addBox(cx, 0.56, 2.0, 0.62, 0.22, 0.62);
    ashlar.addCylinder(cx, 0.67, 2.0, 0.24, 0.21, hf, 18, { flutes: 10, fluteDepth: 0.015 });
    if (hf >= 3.0) {
      ashlar.addBox(cx, 0.67 + hf + 0.11, 2.0, 0.62, 0.22, 0.62);
    }
  }
  // Partial surviving stone architrave lintels linking adjacent intact columns
  ashlar.addBox(-3.5, 4.18, -2.0, 3.45, 0.36, 0.58);
  ashlar.addBox(-2.8, 4.18, 2.0, 2.05, 0.36, 0.58);

  // Fallen column drums along edge
  cliff.addCylinder(-0.5, 0.55, 1.55, 0.22, 0.22, 0.72, 14);
  cliff.addBoulder(1.4, 0.45, -1.35, 0.45, 0.3, 0.38, 701);
  cliff.addBoulder(-4.2, 0.45, 1.35, 0.42, 0.26, 0.35, 707);

  // Triple-bay Temenos Archway Gate spanning the eastern end of the street
  const gateX = 4.65;
  // Rotate gate conceptually by placing bays along Z axis via a mini sub-builder or swapping axes
  const gate = new MeshBuilder();
  gate.addArch(0, 0.28, 0, 3.2, 1.05, 4.2, 1.15, 16);
  gate.addArch(-2.2, 0.28, 0, 1.45, 0.48, 3.5, 1.05, 12);
  gate.addArch(2.2, 0.28, 0, 1.45, 0.48, 3.5, 1.05, 12);
  // Rotate 90° around Y and translate to gateX
  for (let i = 0; i < gate.pos.length / 3; i++) {
    const lx = gate.pos[i * 3];
    const ly = gate.pos[i * 3 + 1];
    const lz = gate.pos[i * 3 + 2];
    const nx = gate.norm[i * 3];
    const ny = gate.norm[i * 3 + 1];
    const nz = gate.norm[i * 3 + 2];
    ashlar.vertex(gateX + lz, ly, -lx, nz, ny, -nx, gate.uv[i * 2], gate.uv[i * 2 + 1], gate.col[i * 3], gate.col[i * 3 + 1], gate.col[i * 3 + 2]);
  }
  const offset = ashlar.pos.length / 3 - gate.pos.length / 3;
  for (const ix of gate.idx) ashlar.idx.push(ix + offset);

  attachMesh(doc, buffer, scene, "ColonnadedFlagstones", flag, mats.flag);
  attachMesh(doc, buffer, scene, "ColonnadedArchitecture", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "ColonnadedFallenStones", cliff, mats.cliff);
  return doc;
}

/** 6. Petra Museum: modern Jordanian rose-sandstone pavilion with cantilevered colonnade & tinted glass. */
async function buildPetraMuseum(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const ashlar = new MeshBuilder();
  const flag = new MeshBuilder();
  const glass = new MeshBuilder();
  const cliff = new MeshBuilder();

  // Stepped limestone entrance plaza
  flag.addBox(0, 0.14, 0, 12.2, 0.28, 8.6, { uvScale: 0.45, aoBottom: 0.78, aoTop: 1 });
  flag.addBox(0, 0.34, -0.6, 10.6, 0.16, 6.8, { uvScale: 0.45 });

  // Main modern sandstone gallery masses (harmonized stepped horizontal geometry)
  ashlar.addBox(-1.6, 1.85, -1.2, 6.6, 2.85, 4.4, { aoBottom: 0.76, aoTop: 1.0 });
  ashlar.addBox(2.8, 1.55, -1.7, 3.8, 2.25, 3.4, { aoBottom: 0.76, aoTop: 1.0 });
  // Dramatic cantilevered shaded entrance overhang
  ashlar.addBox(0.2, 3.22, 0.75, 9.8, 0.38, 3.2, { aoBottom: 0.72, aoTop: 1.0 });
  // Slender stone fins / colonnade piers supporting canopy
  for (const px of [-4.2, -2.1, 0.0, 2.1, 4.2]) {
    ashlar.addBox(px, 1.72, 2.0, 0.28, 2.65, 0.48, { aoBottom: 0.74, aoTop: 1.0 });
  }
  // Raised desert-toned skylight clerestory volume
  ashlar.addBox(-1.8, 3.65, -1.2, 4.2, 0.85, 2.4, { aoBottom: 0.84, aoTop: 1.0 });

  // Recessed dark bronze architectural glass gallery curtain walls
  glass.addBox(-1.2, 1.68, 1.02, 5.2, 2.35, 0.14, { uvScale: 0.6 });
  glass.addBox(2.8, 1.48, 0.02, 3.1, 1.95, 0.14, { uvScale: 0.6 });
  glass.addBox(-1.8, 3.62, 0.02, 3.6, 0.46, 0.12, { uvScale: 0.6 });

  // Natural desert planter rock terraces flanking plaza
  ashlar.addBox(-4.6, 0.56, 2.75, 2.4, 0.48, 1.4);
  ashlar.addBox(4.6, 0.56, 2.75, 2.4, 0.48, 1.4);
  cliff.addBoulder(-4.9, 0.9, 2.7, 0.55, 0.35, 0.42, 811);
  cliff.addBoulder(-4.2, 0.86, 2.8, 0.36, 0.28, 0.32, 817);
  cliff.addBoulder(4.7, 0.9, 2.75, 0.58, 0.36, 0.45, 823);

  attachMesh(doc, buffer, scene, "MuseumPlaza", flag, mats.flag);
  attachMesh(doc, buffer, scene, "MuseumSandstoneMasses", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "MuseumBronzeGlass", glass, mats.glass);
  attachMesh(doc, buffer, scene, "MuseumPlanterRocks", cliff, mats.cliff);
  return doc;
}

/** 7. Street of Facades: soaring cliff face lined with tiered Nabataean rock-cut tomb facades. */
async function buildStreetOfFacades(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const cliff = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const dark = new MeshBuilder();

  // Long stratified rose-sandstone cliff massif
  cliff.addRockMass(0, 0, -1.9, 13.8, 7.6, 3.8, 901, 22, 12, 10, [0.96, 0.9, 0.86], 0.18);
  // Sandy/rocky wadi floor apron
  cliff.addRockMass(0, 0, 1.35, 13.2, 0.34, 3.2, 907, 20, 3, 8, [0.98, 0.93, 0.88], 0.06);

  const tombs = [
    { x: -4.8, y: 0.25, w: 2.1, h: 3.8 },
    { x: -2.4, y: 0.3,  w: 2.3, h: 4.5 },
    { x: 0.0,  y: 0.28, w: 2.45, h: 5.1 },
    { x: 2.45, y: 0.32, w: 2.2, h: 4.1 },
    { x: 4.75, y: 0.26, w: 2.05, h: 3.5 },
  ];

  for (const t of tombs) {
    // Carved main facade frame
    ashlar.addBox(t.x, t.y + t.h / 2, -0.02, t.w, t.h, 0.65, { aoBottom: 0.68, aoTop: 1.0 });
    // Engaged flanking pilasters
    ashlar.addBox(t.x - t.w * 0.42, t.y + t.h * 0.45, 0.28, 0.24, t.h * 0.88, 0.28);
    ashlar.addBox(t.x + t.w * 0.42, t.y + t.h * 0.45, 0.28, 0.24, t.h * 0.88, 0.28);
    // Cavetto cornice
    ashlar.addBox(t.x, t.y + t.h - 0.18, 0.24, t.w + 0.28, 0.24, 0.72);
    // Iconic Nabataean twin crow-stepped merlons
    for (const side of [-1, 1]) {
      const mx = t.x + side * (t.w * 0.34);
      ashlar.addBox(mx, t.y + t.h + 0.14, 0.2, t.w * 0.28, 0.24, 0.56);
      ashlar.addBox(mx, t.y + t.h + 0.34, 0.2, t.w * 0.17, 0.2, 0.46);
    }
    // Recessed dark tomb chamber doorway + lintel
    dark.addBox(t.x, t.y + 0.92, 0.28, t.w * 0.34, 1.55, 0.24);
    ashlar.addBox(t.x, t.y + 1.82, 0.32, t.w * 0.5, 0.2, 0.32);
  }

  for (let i = 0; i < 10; i++) {
    const x = lerp(-5.6, 5.6, hash2(i, 1, 919));
    const z = 1.45 + hash2(i, 2, 919) * 1.1;
    const s = 0.2 + hash2(i, 3, 919) * 0.32;
    cliff.addBoulder(x, 0.25 + s * 0.18, z, s * 1.25, s * 0.62, s, 950 + i);
  }

  attachMesh(doc, buffer, scene, "FacadesCliff", cliff, mats.cliff);
  attachMesh(doc, buffer, scene, "FacadesTombs", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "FacadesPortals", dark, mats.dark);
  return doc;
}

/** 8. Temple of the Winged Lions: elevated sanctuary podium, fluted colonnade & inner cella altar. */
async function buildWingedLions(pbr) {
  const { doc, buffer, scene, mats } = await createBaseDoc(pbr);
  const cliff = new MeshBuilder();
  const flag = new MeshBuilder();
  const ashlar = new MeshBuilder();
  const dark = new MeshBuilder();

  // Rocky hillside terrace podium
  cliff.addRockMass(0, 0, -0.4, 11.4, 1.0, 9.6, 1009, 18, 5, 14, [0.95, 0.9, 0.85], 0.15);
  flag.addBox(0, 0.95, -0.35, 8.6, 0.24, 6.8, { uvScale: 0.45, aoBottom: 0.78, aoTop: 1 });
  // Monumental front entrance staircase
  for (let s = 0; s < 5; s++) {
    ashlar.addBox(0, 0.2 + s * 0.18, 4.15 - s * 0.32, 3.8, 0.2, 0.38);
  }

  const py = 1.07;
  // Surrounding low sandstone cella perimeter walls
  ashlar.addBox(-3.65, py + 0.95, -0.35, 0.55, 1.9, 5.8, { aoBottom: 0.7, aoTop: 1 });
  ashlar.addBox(3.65, py + 0.95, -0.35, 0.55, 1.9, 5.8, { aoBottom: 0.7, aoTop: 1 });
  ashlar.addBox(0, py + 1.15, -3.15, 7.8, 2.3, 0.65, { aoBottom: 0.7, aoTop: 1 });

  // Inner raised cultic altar platform
  ashlar.addBox(0, py + 0.42, -1.35, 3.4, 0.84, 2.4, { aoBottom: 0.72, aoTop: 1 });
  ashlar.addBox(0, py + 1.1, -1.55, 1.4, 0.6, 1.1);
  dark.addBox(0, py + 0.4, -0.1, 0.75, 0.65, 0.18);

  // Fluted interior & portico colonnade (archaeological mix of full and broken drums)
  const colSpecs = [
    [-2.1, -2.1, 2.95], [2.1, -2.1, 3.3],
    [-2.1, -0.3, 3.3],  [2.1, -0.3, 2.1],
    [-2.1,  1.5, 3.3],  [2.1,  1.5, 3.3],
    [-1.05, 2.65, 1.6], [1.05, 2.65, 2.45],
    [-2.85, 2.65, 3.3], [2.85, 2.65, 1.9],
  ];
  for (const [cx, cz, ch] of colSpecs) {
    ashlar.addBox(cx, py + 0.12, cz, 0.6, 0.24, 0.6);
    ashlar.addCylinder(cx, py + 0.24, cz, 0.23, 0.2, ch, 18, { flutes: 10, fluteDepth: 0.014 });
    if (ch >= 3.2) {
      ashlar.addBox(cx, py + 0.24 + ch + 0.12, cz, 0.6, 0.24, 0.6);
    }
  }
  // Surviving partial architrave across rear-left columns
  ashlar.addBox(-2.1, py + 3.84, 0.6, 0.56, 0.34, 2.45);

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const s = 0.25 + hash2(i, 7, 1021) * 0.35;
    cliff.addBoulder(Math.cos(a) * 4.8, 0.5, Math.sin(a) * 3.9, s * 1.2, s * 0.65, s, 1050 + i);
  }

  attachMesh(doc, buffer, scene, "WingedLionsTerrace", cliff, mats.cliff);
  attachMesh(doc, buffer, scene, "WingedLionsPodium", flag, mats.flag);
  attachMesh(doc, buffer, scene, "WingedLionsColumnsAndWalls", ashlar, mats.ashlar);
  attachMesh(doc, buffer, scene, "WingedLionsRecess", dark, mats.dark);
  return doc;
}

/* ------------------------------------------------------------------- Runner */

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  console.log("Generating shared 1024px WebP PBR texture sets...");
  const pbr = {
    cliff: await generateSandstoneCliffPBR(1024),
    ashlar: await generateAshlarStonePBR(1024),
    flag: await generateFlagstonePBR(1024),
    glass: await generateGlassPBR(256),
  };

  const io = new NodeIO().registerExtensions([EXTTextureWebP]);
  const targets = [
    ["siq.glb", buildSiq],
    ["obelisk-tomb.glb", buildObeliskTomb],
    ["djinn-blocks.glb", buildDjinnBlocks],
    ["high-place-of-sacrifice.glb", buildHighPlace],
    ["colonnaded-street.glb", buildColonnadedStreet],
    ["petra-museum.glb", buildPetraMuseum],
    ["street-of-facades.glb", buildStreetOfFacades],
    ["temple-of-winged-lions.glb", buildWingedLions],
  ];

  for (const [filename, builder] of targets) {
    const doc = await builder(pbr);
    const bytes = await io.writeBinary(doc);
    const fullPath = path.join(OUT_DIR, filename);
    await writeFile(fullPath, bytes);
    const mb = (bytes.byteLength / (1024 * 1024)).toFixed(2);
    console.log(`Generated ${filename}: ${mb} MiB (${bytes.byteLength.toLocaleString()} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

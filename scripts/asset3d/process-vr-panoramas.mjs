import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC_DIR = path.join(REPO_ROOT, "assets-source/panoramas");
const OUT_DIR = path.join(REPO_ROOT, "public/panoramas/petra");

const WIDTH = 2048;
const HEIGHT = 1024;
const SEAM_FRACTION = 0.04; // Smooth 4% horizontal wrap crossfade at the rear seam (x = 0 / WIDTH)

/** Crossfade left and right edges into a seamless 360° wrap along x = 0 / WIDTH. */
function makeHorizontallySeamless(rgb, width, height, seamPx) {
  const out = Buffer.from(rgb);
  const stride = width * 3;
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    for (let x = 0; x < seamPx; x++) {
      // Smooth cosine blend from left edge (t=0) into mirrored seam partner from right edge (t=1)
      const t = x / seamPx;
      const w = 0.5 - 0.5 * Math.cos(t * Math.PI); // 0 at edge, 1 at interior
      const lx = row + x * 3;
      const rx = row + (width - seamPx + x) * 3;
      for (let c = 0; c < 3; c++) {
        const avg = (rgb[lx + c] + rgb[rx + c]) * 0.5;
        // Blend outer seam smoothly to shared average so x=0 matches x=width-1 identically
        out[lx + c] = Math.round(avg * (1 - w) + rgb[lx + c] * w);
        out[rx + c] = Math.round(rgb[rx + c] * (1 - w) + avg * w);
      }
    }
  }
  return out;
}

async function processOne(srcFile, slug) {
  const raw = await sharp(srcFile)
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
    .removeAlpha()
    .raw()
    .toBuffer();

  const seamPx = Math.max(8, Math.round(WIDTH * SEAM_FRACTION));
  const seamless = makeHorizontallySeamless(raw, WIDTH, HEIGHT, seamPx);

  const outFile = path.join(OUT_DIR, `${slug}.webp`);
  const info = await sharp(seamless, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } })
    .webp({ quality: 86, effort: 5 })
    .toFile(outFile);

  const kb = (info.size / 1024).toFixed(1);
  console.log(`Processed ${slug}.webp: ${WIDTH}x${HEIGHT}, ${kb} KiB`);
  return info.size;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const files = (await readdir(SRC_DIR)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
  if (!files.length) {
    console.log("No source panoramas found in", SRC_DIR);
    return;
  }
  let total = 0;
  for (const file of files) {
    const slug = path.basename(file, path.extname(file));
    total += await processOne(path.join(SRC_DIR, file), slug);
  }
  console.log(`DONE: ${files.length} panoramas, total ${(total / (1024 * 1024)).toFixed(2)} MiB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

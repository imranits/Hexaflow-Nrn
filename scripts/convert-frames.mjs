/**
 * One-time conversion: PNG/WebP frame sequences → sequential WebP.
 * Usage: node scripts/convert-frames.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");

const FOLDERS = [
  "frames-dark",
  "frames-light",
  "frames-globe-dark",
  "frames-globe-light",
];

const QUALITY = 78;
const CONCURRENCY = 4;

const IMAGE_RE = /\.(png|jpe?g|webp)$/i;
const FRAME_NUM_RE = /frame_(\d+)/i;

function frameNum(name) {
  const m = name.match(FRAME_NUM_RE);
  return m ? parseInt(m[1], 10) : 0;
}

async function convertFolder(folderName) {
  const dir = path.join(PUBLIC, folderName);
  let entries;
  try {
    entries = await fs.readdir(dir);
  } catch {
    console.warn(`Skip missing folder: ${folderName}`);
    return 0;
  }

  const sources = entries
    .filter((f) => IMAGE_RE.test(f) && !f.endsWith(".tmp.webp"))
    .sort((a, b) => frameNum(a) - frameNum(b));

  if (sources.length === 0) {
    console.warn(`No images in ${folderName}`);
    return 0;
  }

  console.log(`\n${folderName}: ${sources.length} files`);

  const tmpNames = [];
  let done = 0;

  async function worker(queue) {
    while (queue.length > 0) {
      const item = queue.shift();
      if (!item) break;
      const { src, seq } = item;
      const tmpName = `frame_${String(seq).padStart(4, "0")}.tmp.webp`;
      const srcPath = path.join(dir, src);
      const tmpPath = path.join(dir, tmpName);

      await sharp(srcPath)
        .webp({ quality: QUALITY, alphaQuality: QUALITY, effort: 4 })
        .toFile(tmpPath);

      tmpNames.push({ tmpName, finalName: `frame_${String(seq).padStart(4, "0")}.webp`, src });
      done++;
      if (done % 50 === 0 || done === sources.length) {
        process.stdout.write(`  ${done}/${sources.length}\r`);
      }
    }
  }

  const queue = sources.map((src, i) => ({ src, seq: i + 1 }));
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue)));
  console.log(`  converted ${sources.length} files`);

  for (const { src } of tmpNames) {
    await fs.unlink(path.join(dir, src)).catch(() => {});
  }

  for (const { tmpName, finalName } of tmpNames) {
    const tmpPath = path.join(dir, tmpName);
    const finalPath = path.join(dir, finalName);
    await fs.unlink(finalPath).catch(() => {});
    await fs.rename(tmpPath, finalPath);
  }

  return sources.length;
}

let total = 0;
for (const folder of FOLDERS) {
  total += await convertFolder(folder);
}
console.log(`\nDone. ${total} frames converted to WebP.`);

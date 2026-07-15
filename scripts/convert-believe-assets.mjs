/**
 * One-time conversion: Believe page PNGs → optimized WebP.
 * Usage: node scripts/convert-believe-assets.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(__dirname, "..", "public", "believe-pg");

const QUALITY = 80;
const DESKTOP_MAX_WIDTH = 1672;
const MOBILE_MAX_WIDTH = 828;

/** @type {{ src: string; out: string; mobile?: boolean }[]} */
const ASSETS = [
  { src: "sky_night.png", out: "sky_night.webp" },
  { src: "sky_night_mobile.PNG", out: "sky_night_mobile.webp", mobile: true },
  { src: "city-night.png", out: "city-night.webp" },
  { src: "person-night.png", out: "person-night.webp" },
  { src: "sky-day.png", out: "sky-day.webp" },
  { src: "sky-day-mobile.PNG", out: "sky-day-mobile.webp", mobile: true },
  { src: "city_day.png", out: "city-day.webp" },
  { src: "person.png", out: "person.webp" },
];

const UNUSED = [
  "sky_day1.png",
  "sky_night1.png",
  "sky_night_mobile1.png",
  "ChatGPT Image Jul 13, 2026, 04_23_07 AM.png",
];

async function convertAsset({ src, out, mobile }) {
  const srcPath = path.join(DIR, src);
  const outPath = path.join(DIR, out);
  const maxWidth = mobile ? MOBILE_MAX_WIDTH : DESKTOP_MAX_WIDTH;

  let pipeline = sharp(srcPath).resize({ width: maxWidth, withoutEnlargement: true });
  await pipeline
    .webp({ quality: QUALITY, alphaQuality: QUALITY, effort: 4 })
    .toFile(outPath);

  const [srcStat, outStat] = await Promise.all([fs.stat(srcPath), fs.stat(outPath)]);
  const saved = Math.round((1 - outStat.size / srcStat.size) * 100);
  console.log(`  ${src} → ${out} (${Math.round(outStat.size / 1024)}KB, -${saved}%)`);
}

console.log("Converting Believe assets to WebP...\n");
for (const asset of ASSETS) {
  await convertAsset(asset);
}

console.log("\nRemoving source PNGs...");
for (const { src } of ASSETS) {
  await fs.unlink(path.join(DIR, src)).catch(() => {});
  console.log(`  deleted ${src}`);
}

console.log("\nRemoving unused duplicates...");
for (const file of UNUSED) {
  await fs.unlink(path.join(DIR, file)).catch(() => {});
  console.log(`  deleted ${file}`);
}

console.log("\nDone.");

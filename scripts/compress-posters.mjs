import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_THUMB = path.join(ROOT, "public", "posters");
const SRC_FULL = path.join(SRC_THUMB, "full");
const OUT_THUMB = path.join(ROOT, "public", "posters-opt");
const OUT_FULL = path.join(OUT_THUMB, "full");

async function compressFolder(srcDir, outDir, maxHeight, quality) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(outDir, { recursive: true });

  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".webp")) continue;
    const inputPath = path.join(srcDir, entry.name);
    const outputPath = path.join(outDir, entry.name);

    await sharp(inputPath)
      .resize({ height: maxHeight, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(outputPath);
    console.log("OK:", entry.name);
  }
}

await compressFolder(SRC_THUMB, OUT_THUMB, 600, 70);
await compressFolder(SRC_FULL, OUT_FULL, 1200, 75);
console.log("Done -> public/posters-opt");
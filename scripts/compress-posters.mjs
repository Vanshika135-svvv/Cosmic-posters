import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const THUMB_DIR = path.join(ROOT, "public", "posters");
const FULL_DIR = path.join(THUMB_DIR, "full");

async function compressDir(dir, maxHeight, quality) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".webp")) continue;
    const filePath = path.join(dir, entry.name);
    const tempPath = `${filePath}.tmp`;

    await sharp(filePath)
      .resize({ height: maxHeight, withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toFile(tempPath);

    fs.renameSync(tempPath, filePath);
    console.log("Compressed:", path.relative(ROOT, filePath));
  }
}

await compressDir(THUMB_DIR, 640, 76);
await compressDir(FULL_DIR, 1600, 82);
console.log("Done compressing WebP posters.");
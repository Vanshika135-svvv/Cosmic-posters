import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const THUMB_DIR = path.join(ROOT, "public", "posters");
const FULL_DIR = path.join(THUMB_DIR, "full");
const OUT_FILE = path.join(ROOT, "src", "data", "posters.manifest.json");

function fileHash(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

const files = fs
  .readdirSync(THUMB_DIR)
  .filter((name) => /^poster-\d+\.webp$/i.test(name))
  .sort();

const manifest = files.map((fileName, index) => {
  const slug = fileName.replace(/\.webp$/i, "");
  const id = Number(slug.replace("poster-", ""));
  const thumbPath = path.join(THUMB_DIR, fileName);
  const fullPath = path.join(FULL_DIR, fileName);
  const v = fileHash(thumbPath);
  const hasFull = fs.existsSync(fullPath);

  return {
    id,
    index,
    slug,
    thumbUrl: `/posters/${fileName}?v=${v}`,
    fullUrl: hasFull
      ? `/posters/full/${fileName}?v=${fileHash(fullPath)}`
      : `/posters/${fileName}?v=${v}`,
  };
});

fs.writeFileSync(OUT_FILE, JSON.stringify(manifest, null, 2));
console.log(`Generated ${manifest.length} manifest entries -> src/data/posters.manifest.json`);
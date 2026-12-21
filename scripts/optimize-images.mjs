import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_DIR = path.resolve(__dirname, '../src/assets/projects');
const ORIGINALS_DIR = path.join(PROJECTS_DIR, 'originals');

const RASTER_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const INPUT_RAW_EXTS = new Set(['.png', '.jpg', '.jpeg']);
const MAX_BYTES = 200 * 1024;
const DESKTOP_MAX_WIDTH = 1600;
const MOBILE_MAX_WIDTH = 800;

function toSlugBaseName(filename) {
  const stem = path.basename(filename, path.extname(filename));
  return stem
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function moveNewOriginals() {
  await fs.mkdir(ORIGINALS_DIR, { recursive: true });
  const entries = await fs.readdir(PROJECTS_DIR, { withFileTypes: true });
  const existingOriginals = new Set(
    (await fs.readdir(ORIGINALS_DIR)).map((name) => toSlugBaseName(name))
  );

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!RASTER_EXTS.has(ext)) {
      continue;
    }

    const slug = toSlugBaseName(entry.name);
    const shouldMove = INPUT_RAW_EXTS.has(ext) || !existingOriginals.has(slug);
    if (!shouldMove) {
      continue;
    }

    const srcPath = path.join(PROJECTS_DIR, entry.name);
    const destPath = path.join(ORIGINALS_DIR, entry.name);

    // Preserve original file in originals/ before removing from active projects folder.
    await fs.copyFile(srcPath, destPath);
    await fs.unlink(srcPath);
    existingOriginals.add(slug);
    console.log(`Archived original: ${entry.name} -> originals/${entry.name}`);
  }
}

async function optimizeSingle(originalFile) {
  const inputPath = path.join(ORIGINALS_DIR, originalFile);
  const slug = toSlugBaseName(originalFile);
  const outputFile = `${slug}.webp`;
  const outputPath = path.join(PROJECTS_DIR, outputFile);

  const image = sharp(inputPath);
  const meta = await image.metadata();
  const isMobile =
    /mobile/i.test(originalFile) || Boolean(meta.height && meta.width && meta.height > meta.width);

  let targetWidth = isMobile ? MOBILE_MAX_WIDTH : DESKTOP_MAX_WIDTH;
  if (meta.width && meta.width < targetWidth) {
    targetWidth = meta.width;
  }

  let bestBuffer = null;
  let bestInfo = null;

  for (let pass = 0; pass < 2; pass += 1) {
    const widthForPass = pass === 0 ? targetWidth : Math.round(targetWidth * 0.85);
    for (let quality = 82; quality >= 48; quality -= 6) {
      const { data, info } = await sharp(inputPath)
        .rotate()
        .resize({ width: widthForPass, withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer({ resolveWithObject: true });

      bestBuffer = data;
      bestInfo = info;

      if (data.length <= MAX_BYTES) {
        break;
      }
    }

    if (bestBuffer && bestBuffer.length <= MAX_BYTES) {
      break;
    }
  }

  if (!bestBuffer || !bestInfo) {
    throw new Error(`Failed to optimize ${originalFile}`);
  }

  await fs.writeFile(outputPath, bestBuffer);
  const kb = (bestBuffer.length / 1024).toFixed(1);
  const kind = isMobile ? 'mobile' : 'desktop';
  console.log(
    `Optimized (${kind}): ${outputFile} — ${bestInfo.width}x${bestInfo.height}, ${kb} KB`
  );
}

async function main() {
  await moveNewOriginals();

  const originals = (await fs.readdir(ORIGINALS_DIR)).filter((name) =>
    RASTER_EXTS.has(path.extname(name).toLowerCase())
  );

  if (originals.length === 0) {
    console.log('No raster images found in client/src/assets/projects/originals/.');
    return;
  }

  for (const file of originals) {
    await optimizeSingle(file);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

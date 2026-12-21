import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'dist', 'assets');
const budgets = { js: 120 * 1024, css: 45 * 1024 };

async function checkBundle() {
  const files = await fs.readdir(assets);
  const entries = [
    ['js', files.find((file) => /^index-.*\.js$/.test(file))],
    ['css', files.find((file) => /^index-.*\.css$/.test(file))],
  ];
  let failed = false;
  for (const [type, name] of entries) {
    if (!name) throw new Error(`Missing production ${type.toUpperCase()} entry. Run npm run build first.`);
    const raw = await fs.readFile(path.join(assets, name));
    const compressedBytes = gzipSync(raw).byteLength;
    console.log(`${type.toUpperCase()}: ${(compressedBytes / 1024).toFixed(1)} KB gzip (limit ${(budgets[type] / 1024).toFixed(0)} KB)`);
    if (compressedBytes > budgets[type]) failed = true;
  }
  if (failed) throw new Error('Initial bundle exceeded the gzip budget. Inspect the Vite bundle before shipping.');
}

checkBundle().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

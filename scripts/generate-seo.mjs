import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { publicRoutes } from './public-routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(CLIENT_ROOT, 'public');

function parseEnvFile(raw) {
  const vars = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

export async function resolveSiteUrl() {
  let value = process.env.VITE_SITE_URL;
  for (const envFile of value ? [] : ['.env.production', '.env', '.env.example']) {
    try {
      const content = await fs.readFile(path.join(CLIENT_ROOT, envFile), 'utf8');
      const parsed = parseEnvFile(content);
      if (parsed.VITE_SITE_URL) {
        value = parsed.VITE_SITE_URL;
        break;
      }
    } catch {
      // Try next candidate file.
    }
  }

  if (!value) throw new Error('VITE_SITE_URL is not configured in .env or .env.example');
  let url;
  try { url = new URL(value); } catch { throw new Error('VITE_SITE_URL must be a valid HTTPS origin.'); }
  if (url.protocol !== 'https:' || url.origin !== value.replace(/\/+$/, '')) {
    throw new Error('VITE_SITE_URL must be an HTTPS origin without a path.');
  }
  return url.origin;
}

async function generateOgImage() {
  const outPath = path.join(PUBLIC_DIR, 'og-image.png');
  try {
    await fs.access(outPath);
    console.log('Skipped og-image.png (already exists)');
    return;
  } catch {
    // Generate centered solid-navy og-image.png when missing.
  }

  // Logo group spans x=170..1030 (860px wide) centered inside 1200x630.
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0A1324"/>
  <g transform="translate(170, 195)">
    <g transform="scale(0.52)">
      <polygon points="0,0 84,84 84,376 0,460" fill="#006BFF"/>
      <polygon points="0,0 116,0 152,84 84,84" fill="#0055CC"/>
      <polygon points="104,0 116,0 152,84 138,84" fill="#003E99"/>
      <polygon points="0,460 84,376 152,376 116,460" fill="#0055CC"/>
      <polygon points="138,376 152,376 116,460 104,460" fill="#003E99"/>
      <polygon points="320,0 398,0 398,74 298,230 252,158" fill="#FFFFFF"/>
      <polygon points="298,230 398,386 398,460 320,460 252,302" fill="#FFFFFF"/>
      <polygon points="206,230 298,230 202,460 114,460" fill="#0054C8"/>
      <polygon points="206,230 298,230 288,254 196,254" fill="#003B94"/>
      <polygon points="114,0 202,0 298,230 206,230" fill="#0077FF"/>
    </g>
    <text x="260" y="142" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="120" font-weight="900" letter-spacing="8" fill="#FFFFFF">DEVEX</text>
    <text x="266" y="206" font-family="DejaVu Sans, Arial, Helvetica, sans-serif" font-size="44" font-weight="600" letter-spacing="17" fill="#CBD5E1">SOLUTIONS</text>
  </g>
</svg>`.trim();

  const info = await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toFile(outPath);

  console.log(
    `Generated og-image.png (${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB)`
  );
}

async function main() {
  const siteUrl = await resolveSiteUrl();
  const urlsXml = publicRoutes
    .map(
      (route) => `  <url>
    <loc>${siteUrl}${route.path}</loc>
    <priority>${route.priority}</priority>
  </url>`
    )
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;

  const crawlerRules = ['Googlebot', 'Googlebot-Image', 'Bingbot', 'facebookexternalhit', 'Facebot',
    'Twitterbot', 'LinkedInBot', 'WhatsApp', 'Discordbot', 'Slackbot'];
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /fazi-admin
Disallow: /api/

${crawlerRules.map((agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /fazi-admin\nDisallow: /api/`).join('\n\n')}

Sitemap: ${siteUrl}/sitemap.xml
`;

  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');
  await generateOgImage();
  console.log(`Generated sitemap.xml and robots.txt for ${siteUrl}`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

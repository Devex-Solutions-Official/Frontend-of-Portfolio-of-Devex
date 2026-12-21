import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectRoutes } from './public-routes.mjs';
import { resolveSiteUrl } from './generate-seo.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(scriptDir, '../dist');

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(`<meta(?=[^>]*\\b${attribute}="${key}")(?=[^>]*\\bcontent=")[^>]*>`);
  const tag = `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

async function main() {
  const sourceHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const siteUrl = await resolveSiteUrl();
  const ogImage = `${siteUrl}/og-image.png`;

  for (const route of projectRoutes) {
    const canonical = `${siteUrl}${route.path}`;
    const title = `${route.title} | Devex Solutions`;
    let html = sourceHtml.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(title)}</title>`);
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`);
    html = replaceMeta(html, 'name', 'description', route.description);
    html = replaceMeta(html, 'property', 'og:title', title);
    html = replaceMeta(html, 'property', 'og:description', route.description);
    html = replaceMeta(html, 'property', 'og:url', canonical);
    html = replaceMeta(html, 'property', 'og:image', ogImage);
    html = replaceMeta(html, 'property', 'og:image:secure_url', ogImage);
    html = replaceMeta(html, 'name', 'twitter:title', title);
    html = replaceMeta(html, 'name', 'twitter:description', route.description);
    html = replaceMeta(html, 'name', 'twitter:image', ogImage);

    const outputPath = path.join(distDir, ...route.path.split('/').filter(Boolean), 'index.html');
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, html, 'utf8');
  }
  console.log(`Generated share-preview HTML for ${projectRoutes.length} project pages.`);
}

main().catch((error) => {
  console.error('Unable to generate project share previews:', error);
  process.exitCode = 1;
});

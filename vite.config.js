import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readEnvExampleSiteUrl() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, '.env.example'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.startsWith('VITE_SITE_URL=')) {
        return trimmed.slice('VITE_SITE_URL='.length).trim().replace(/\/+$/, '');
      }
    }
  } catch {
    // Ignore missing .env.example
  }
  return '';
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  const siteUrl = (env.VITE_SITE_URL || readEnvExampleSiteUrl()).replace(/\/+$/, '');

  return {
    plugins: [
      react(),
      {
        name: 'inject-site-url-html',
        transformIndexHtml: {
          order: 'post',
          handler(html, ctx) {
            let output = html.replace(/%VITE_SITE_URL%/g, siteUrl);

            if (ctx?.bundle) {
              const bodyFontAsset = Object.keys(ctx.bundle).find((key) =>
                /plus-jakarta-sans-latin-400-normal-.*\.woff2$/.test(key)
              );
              if (bodyFontAsset) {
                const preloadTag = `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/${bodyFontAsset}" />\n`;
                output = output.replace('</head>', `${preloadTag}  </head>`);
              }
            }

            return output;
          },
        },
      },
    ],
    define: {
      'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl),
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:8000',
          changeOrigin: true,
        },
        '/media': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:8000',
          changeOrigin: true,
        },
      },
    },
    preview: {
      proxy: {},
    },
  };
});

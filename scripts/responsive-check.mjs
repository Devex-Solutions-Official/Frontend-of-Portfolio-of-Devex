import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_ROOT = path.resolve(__dirname, '..');
const REPORT_DIR = path.join(CLIENT_ROOT, 'responsive-report');

const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const WIDTHS = [360, 390, 768, 1024, 1440];
const AXE_WIDTHS = new Set([360, 1440]);
const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'work-underpure', path: '/work/underpure' },
  { name: 'work-quickbite', path: '/work/quickbite' },
  { name: 'privacy', path: '/privacy' },
  { name: 'not-found', path: '/non-existent-route-404' },
];

function runNodeScript(scriptPath, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath, ...args], {
      cwd,
      stdio: 'inherit',
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${scriptPath} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait and retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function main() {
  await fs.mkdir(REPORT_DIR, { recursive: true });

  const viteBin = path.join(CLIENT_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const seoScript = path.join(CLIENT_ROOT, 'scripts', 'generate-seo.mjs');

  console.log('1. Building client for preview...');
  await runNodeScript(seoScript, [], CLIENT_ROOT);
  await runNodeScript(viteBin, ['build'], CLIENT_ROOT);

  console.log('2. Starting Vite preview server...');
  const previewProc = spawn(
    process.execPath,
    [viteBin, 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
    { cwd: CLIENT_ROOT, stdio: 'pipe' }
  );

  let browser;
  const results = [];
  const axeResults = [];

  try {
    await waitForServer(`${BASE_URL}/`);

    browser = await chromium.launch({ headless: true });

    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();

      for (const route of ROUTES) {
        const consoleErrors = [];
        const pageErrors = [];
        const externalRequests = [];

        const onConsole = (msg) => {
          if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
          }
        };
        const onPageError = (err) => {
          pageErrors.push(String(err));
        };
        const onRequest = (req) => {
          const url = req.url();
          if (
            !url.startsWith(BASE_URL) &&
            !url.startsWith('data:') &&
            !url.startsWith('blob:')
          ) {
            externalRequests.push(url);
          }
        };

        page.on('console', onConsole);
        page.on('pageerror', onPageError);
        page.on('request', onRequest);

        await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);

        // Full-page screenshot
        const screenshotPath = path.join(REPORT_DIR, `${route.name}-${width}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });

        // Horizontal overflow & offending elements
        const overflow = await page.evaluate(() => {
          const cw = document.documentElement.clientWidth;
          const sw = document.documentElement.scrollWidth;
          const offenders = [];

          if (sw > cw) {
            const all = document.querySelectorAll('body *');
            for (const el of all) {
              const style = window.getComputedStyle(el);
              if (style.display === 'none' || style.visibility === 'hidden') continue;
              if (el.classList.contains('sr-only')) continue;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 && rect.height === 0) continue;
              if (rect.right > cw + 0.5 || rect.left < -0.5) {
                const label =
                  el.tagName.toLowerCase() +
                  (el.id ? `#${el.id}` : '') +
                  (el.className && typeof el.className === 'string'
                    ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
                    : '');
                offenders.push({
                  element: label,
                  left: Math.round(rect.left),
                  right: Math.round(rect.right),
                  clientWidth: cw,
                });
                if (offenders.length >= 15) break;
              }
            }
          }

          return { hasOverflow: sw > cw, scrollWidth: sw, clientWidth: cw, offenders };
        });

        // Interactive elements smaller than 44x44px
        const smallTargets = await page.evaluate(() => {
          const selectors = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"]';
          const items = [];
          for (const el of document.querySelectorAll(selectors)) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            if (el.closest('.sr-only') || el.classList.contains('sr-only')) continue;
            if (el.closest('[hidden]')) continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.width < 43.5 || rect.height < 43.5) {
              items.push({
                tag: el.tagName.toLowerCase(),
                text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50),
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              });
            }
          }
          return items;
        });

        // WhatsApp floating button overlap check across top, middle, and bottom scroll positions
        const whatsappOverlaps = await page.evaluate(async () => {
          const wa = document.querySelector('a[aria-label*="WhatsApp"].fixed');
          if (!wa) return [{ error: 'Floating WhatsApp button not found' }];

          const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const scrollStops = [0, Math.round(maxScroll / 2), maxScroll];
          const overlaps = [];
          const seen = new Set();

          for (const y of scrollStops) {
            window.scrollTo({ top: y, behavior: 'instant' });
            await new Promise((r) => setTimeout(r, 30));
            const waRect = wa.getBoundingClientRect();
            const candidates = document.querySelectorAll(
              'a[href], button, input:not([type="hidden"]), select, textarea'
            );

            for (const el of candidates) {
              if (el === wa) continue;
              const style = window.getComputedStyle(el);
              if (style.display === 'none' || style.visibility === 'hidden') continue;
              if (el.closest('.sr-only') || el.classList.contains('sr-only')) continue;
              if (el.closest('[hidden]')) continue;
              const r = el.getBoundingClientRect();
              if (r.width === 0 || r.height === 0) continue;

              const intersects = !(
                r.right <= waRect.left + 1 ||
                r.left >= waRect.right - 1 ||
                r.bottom <= waRect.top + 1 ||
                r.top >= waRect.bottom - 1
              );

              if (intersects) {
                const desc = `${el.tagName.toLowerCase()}: ${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)}`;
                const key = `${y}:${desc}`;
                if (!seen.has(key)) {
                  seen.add(key);
                  overlaps.push({ scrollY: y, element: desc });
                }
              }
            }
          }

          window.scrollTo({ top: 0, behavior: 'instant' });
          return overlaps;
        });

        // Navbar checks
        const navbarCheck = await page.evaluate(() => {
          const header = document.querySelector('header');
          if (!header) return { ok: false, issues: ['Missing <header>'] };
          const issues = [];
          const hRect = header.getBoundingClientRect();
          if (hRect.height > 76) {
            issues.push(`Header taller than expected: ${Math.round(hRect.height)}px`);
          }
          if (header.scrollWidth > header.clientWidth) {
            issues.push(`Header overflow: ${header.scrollWidth} > ${header.clientWidth}`);
          }

          const desktopLinks = header.querySelectorAll('nav[aria-label="Primary navigation"] a');
          for (const link of desktopLinks) {
            const style = window.getComputedStyle(link);
            if (style.display === 'none') continue;
            const r = link.getBoundingClientRect();
            if (r.width === 0) continue;
            if (r.right > hRect.right + 0.5) {
              issues.push(`Clipped nav link: ${link.textContent?.trim()}`);
            }
            if (link.tagName === 'A' && !link.className.includes('rounded-button')) {
              const range = document.createRange();
              range.selectNodeContents(link);
              if (range.getClientRects().length > 1) {
                issues.push(`Wrapped nav link: ${link.textContent?.trim()}`);
              }
            }
          }

          return { ok: issues.length === 0, issues };
        });

        // Mobile drawer open & close check at mobile/tablet widths (< 1024px)
        if (width < 1024 && route.name === 'home') {
          const toggle = page.locator('header button[aria-controls="mobile-nav-menu"]');
          await toggle.click();
          const expandedAfterOpen = await toggle.getAttribute('aria-expanded');
          const drawerVisible = await page.locator('#mobile-nav-menu').isVisible();

          if (expandedAfterOpen !== 'true' || !drawerVisible) {
            navbarCheck.ok = false;
            navbarCheck.issues.push('Mobile drawer failed to open');
          }

          await page.keyboard.press('Escape');
          const expandedAfterEsc = await toggle.getAttribute('aria-expanded');
          const drawerAfterEsc = await page.locator('#mobile-nav-menu').count();
          if (expandedAfterEsc !== 'false' || drawerAfterEsc > 0) {
            navbarCheck.ok = false;
            navbarCheck.issues.push('Mobile drawer failed to close on Escape');
          }
        }

        // Axe check on 360 and 1440
        if (AXE_WIDTHS.has(width)) {
          const axe = await new AxeBuilder({ page }).analyze();
          const seriousOrCritical = axe.violations.filter(
            (v) => v.impact === 'serious' || v.impact === 'critical'
          );
          axeResults.push({
            route: route.path,
            width,
            totalViolations: axe.violations.length,
            seriousOrCriticalCount: seriousOrCritical.length,
            violations: axe.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              description: v.description,
              nodes: v.nodes.length,
              targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
            })),
          });
        }

        page.off('console', onConsole);
        page.off('pageerror', onPageError);
        page.off('request', onRequest);

        results.push({
          route: route.path,
          width,
          hasOverflow: overflow.hasOverflow,
          overflowOffenders: overflow.offenders,
          smallTargetsCount: smallTargets.length,
          smallTargets,
          whatsappOverlapsCount: whatsappOverlaps.length,
          whatsappOverlaps,
          navbarOk: navbarCheck.ok,
          navbarIssues: navbarCheck.issues,
          consoleErrorsCount: consoleErrors.length + pageErrors.length,
          consoleErrors: [...consoleErrors, ...pageErrors],
          externalRequestsCount: externalRequests.length,
          externalRequests,
        });
      }

      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    previewProc.kill();
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    results,
    axeResults,
  };

  await fs.writeFile(path.join(REPORT_DIR, 'summary.json'), JSON.stringify(summary, null, 2));

  console.log('\n=== Responsive Check Summary ===');
  for (const row of results) {
    console.log(
      `${row.route.padEnd(28)} ${String(row.width).padStart(4)}px | overflow=${row.hasOverflow} | small<44=${row.smallTargetsCount} | waOverlap=${row.whatsappOverlapsCount} | navOk=${row.navbarOk} | consoleErr=${row.consoleErrorsCount} | extReq=${row.externalRequestsCount}`
    );
  }

  console.log('\n=== Axe Accessibility Summary (360px & 1440px) ===');
  for (const ax of axeResults) {
    console.log(
      `${ax.route.padEnd(28)} ${String(ax.width).padStart(4)}px | total=${ax.totalViolations} | serious/critical=${ax.seriousOrCriticalCount}`
    );
    for (const v of ax.violations) {
      console.log(`   - [${v.impact}] ${v.id}: ${v.description} (${v.nodes} nodes)`);
    }
  }

  const hasFailures =
    results.some(
      (r) =>
        r.hasOverflow ||
        r.smallTargetsCount > 0 ||
        r.whatsappOverlapsCount > 0 ||
        !r.navbarOk ||
        r.consoleErrorsCount > 0 ||
        r.externalRequestsCount > 0
    ) || axeResults.some((a) => a.seriousOrCriticalCount > 0);

  if (hasFailures) {
    console.log('\nIssues detected. See client/responsive-report/summary.json for full details.');
    process.exitCode = 1;
  } else {
    console.log('\nAll responsive and accessibility checks passed with 0 issues.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

// Browser QA over the built site served at QA_BASE (default http://127.0.0.1:4321).
// For every route and every width it checks: horizontal overflow, console errors and exceptions,
// failed requests, broken images, images without alt, interactive targets smaller than 24 px,
// a single h1, and that the hero of Home shows name, headline, photo, a CTA and "PNAS" at 1366×768.
// Usage: node scripts/qa-browser.mjs [--shots DIR]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './lib/cdp.mjs';

const base = process.env.QA_BASE ?? 'http://127.0.0.1:4321';
const routes = [
  '/', '/research/', '/leadership/', '/publications/', '/engineering/', '/engineering/document-automation/',
  '/engineering/seguria/', '/engineering/briga-sales-os/', '/engineering/residential-visualization/', '/about/', '/cv/',
  '/contact/', '/404/',
];
const widths = [375, 390, 768, 1024, 1440, 1920];
const shotsIndex = process.argv.indexOf('--shots');
const shotsDir = shotsIndex > -1 ? process.argv[shotsIndex + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const probe = `(() => {
  const doc = document.documentElement;
  const overflow = doc.scrollWidth - doc.clientWidth;
  const wide = overflow > 0
    ? Array.from(document.querySelectorAll('body *')).filter((el) => !el.closest('details:not([open])') && el.getBoundingClientRect().right > doc.clientWidth + 1)
        .slice(0, 5).map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''))
    : [];
  const images = Array.from(document.images);
  const broken = images.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
  const noAlt = images.filter((img) => !img.hasAttribute('alt')).map((img) => img.src);
  const small = Array.from(document.querySelectorAll('a[href], button, summary'))
    .filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      return r.width > 0 && s.visibility !== 'hidden' && s.display !== 'none' && (r.height < 24 || r.width < 24) && !el.closest('p, li, dd, figcaption, td'); })
    .map((el) => (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30));
  return { overflow, wide, broken, noAlt, small, h1: document.querySelectorAll('h1').length, title: document.title };
})()`;

const browser = await launch();
const page = await browser.newPage();
await page.reducedMotion(true);
const problems = [];
let checks = 0;

for (const width of widths) {
  await page.viewport(width, width < 700 ? 844 : 900);
  for (const route of routes) {
    await page.viewport(width, width < 700 ? 844 : 900);
    await page.goto(base + route);
    await page.evaluate(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300)); })()`);
    const result = await page.evaluate(probe);
    checks += 1;
    const where = `${route} @${width}`;
    const consoleErrors = page.events
      .filter((e) => (e.method === 'Runtime.exceptionThrown') || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
      .map((e) => e.params.exceptionDetails?.exception?.description ?? e.params.entry?.text ?? JSON.stringify(e.params.args?.[0]?.value));
    const failed = page.events
      .filter((e) => e.method === 'Network.responseReceived' && e.params.response.status >= 400)
      .map((e) => `${e.params.response.status} ${e.params.response.url}`)
      .filter((line) => !(route === '/404/' && line.endsWith('/404/')));
    if (result.overflow > 0) problems.push(`${where}: horizontal overflow ${result.overflow}px (${result.wide.join(', ')})`);
    if (consoleErrors.length) problems.push(`${where}: console: ${consoleErrors.join(' | ')}`);
    if (failed.length) problems.push(`${where}: failed requests: ${failed.join(', ')}`);
    if (result.broken.length) problems.push(`${where}: broken images: ${result.broken.join(', ')}`);
    if (result.noAlt.length) problems.push(`${where}: images without alt: ${result.noAlt.join(', ')}`);
    if (result.small.length) problems.push(`${where}: small targets: ${result.small.join(' / ')}`);
    if (result.h1 !== 1) problems.push(`${where}: ${result.h1} h1 elements`);
    if (shotsDir) {
      const name = `${route.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home'}_${width}.png`;
      writeFileSync(join(shotsDir, name), await page.screenshot({ fullPage: true }));
    }
  }
}

// First-screen acceptance criteria for Home (HOMEPAGE_STRATEGY.md).
for (const [w, h, needs] of [
  [1366, 768, ['H. Isaac Rubio', 'Medical student and biomedical researcher', 'Medicine. Computational Biology. AI for Science.', 'Download CV', 'PNAS', 'IMG']],
  [390, 844, ['H. Isaac Rubio', 'Medical student and biomedical researcher', 'UABC']],
]) {
  await page.viewport(w, h);
  await page.goto(`${base}/`);
  const visible = await page.evaluate(`(() => {
    const vh = innerHeight; const out = [];
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { const n = walker.currentNode; const r = n.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh && n.textContent.trim()) out.push(n.textContent.trim()); }
    const img = document.querySelector('.hero__photo img'); const ir = img && img.getBoundingClientRect();
    if (ir && ir.top < vh - 80) out.push('IMG');
    return out.join(' ');
  })()`);
  checks += 1;
  const missing = needs.filter((needle) => !visible.includes(needle));
  if (missing.length) problems.push(`/ first screen @${w}x${h}: missing ${missing.join(', ')}`);
}

await browser.close();
console.log(`browser QA: ${checks} checks, ${problems.length} problems`);
for (const line of problems) console.log('  - ' + line);
process.exit(problems.length ? 1 : 0);

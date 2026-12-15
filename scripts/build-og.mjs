// Social preview image (1200×630) and touch icon (180×180), rendered by headless Chrome from local HTML.
// Output: public/og/default.jpg and public/apple-touch-icon.png. Screenshots carry no camera metadata.
// Usage: npm run og
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './lib/cdp.mjs';

const root = resolve(import.meta.dirname, '..');
const url = (path) => pathToFileURL(join(root, path)).href;
const font = (pkg, file) => url(`node_modules/${pkg}/files/${file}`);

// Mark: a node and its two neighbours (same drawing as the header wordmark).
const mark = (size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.6"><path d="M12 12 4.5 6.5M12 12l7.5-5.5M12 12v9"/><circle cx="12" cy="12" r="3" fill="${color}" stroke="none"/><circle cx="4.5" cy="6.5" r="2"/><circle cx="19.5" cy="6.5" r="2"/><circle cx="12" cy="21" r="1.6"/></svg>`;

const css = `
  @font-face { font-family: HirDisplay; src: url(${font('@fontsource-variable/space-grotesk', 'space-grotesk-latin-wght-normal.woff2')}); font-weight: 300 700; }
  @font-face { font-family: HirSans; src: url(${font('@fontsource-variable/inter', 'inter-latin-wght-normal.woff2')}); font-weight: 100 900; }
  @font-face { font-family: HirMono; src: url(${font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2')}); font-weight: 500; }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #f8fafd; color: #071b36; font-family: HirSans; overflow: hidden; }
`;

const og = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
  .frame { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 420px; }
  .text { padding: 64px 56px 60px 72px; display: flex; flex-direction: column; justify-content: space-between; }
  .fields { font-size: 20px; font-weight: 600; color: #2459de; }
  .name { margin-top: 18px; font-family: HirDisplay; font-weight: 700; font-size: 88px; line-height: 0.95; letter-spacing: -0.035em; }
  .line { font-family: HirDisplay; font-weight: 500; font-size: 36px; line-height: 1.18; letter-spacing: -0.015em; max-width: 16em; text-wrap: balance; color: #12365d; }
  .meta { display: flex; align-items: center; gap: 14px; padding-top: 22px; border-top: 1px solid #d9e3f0; font-size: 18px; font-weight: 500; color: #465a75; white-space: nowrap; }
  .photo { margin: 48px 48px 48px 0; border-radius: 12px; background: #f1f6fc url(${url('src/assets/images/portrait-h-isaac-rubio.jpg')}) 50% 25% / cover no-repeat; box-shadow: 0 24px 48px -32px rgb(7 27 54 / 0.45); }
</style></head><body><div class="frame">
  <div class="text">
    <div><p class="fields">Experimental biology · Computational biology</p><p class="name">H. Isaac<br>Rubio</p></div>
    <p class="line">Medicine. Computational Biology. AI for Science.</p>
    <p class="meta">${mark(22, '#2459de')}Medical Student · Biomedical Researcher · Technology Founder</p>
  </div>
  <div class="photo"></div>
</div></body></html>`;

const icon = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
  body { width: 180px; height: 180px; background: #071b36; display: grid; place-items: center; }
</style></head><body>${mark(112, '#76b7ff')}</body></html>`;

const work = mkdtempSync(join(tmpdir(), 'hir-og-'));
const browser = await launch();
const page = await browser.newPage();
try {
  mkdirSync(join(root, 'public/og'), { recursive: true });
  for (const [name, html, width, height, out, format] of [
    ['og.html', og, 1200, 630, 'public/og/default.jpg', 'jpeg'],
    ['icon.html', icon, 180, 180, 'public/apple-touch-icon.png', 'png'],
  ]) {
    const file = join(work, name);
    writeFileSync(file, html);
    await page.viewport(width, height, { mobile: false });
    await page.goto(pathToFileURL(file).href);
    const image = await page.screenshot({ format, quality: format === 'jpeg' ? 86 : undefined });
    writeFileSync(join(root, out), image);
    console.log(`${out} ${width}x${height} ${(image.length / 1024).toFixed(0)} KB`);
  }
} finally {
  await browser.close();
  rmSync(work, { recursive: true, force: true });
}

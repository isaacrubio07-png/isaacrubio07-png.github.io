// Internal QA screenshots. Usage:
//   node scripts/shot.mjs OUT_DIR PATH[,PATH…] WIDTHxHEIGHT[,…] [full]
// "full" captures the whole page with reduced motion (every section visible).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './lib/cdp.mjs';

const [outDir, paths, sizes, mode] = process.argv.slice(2);
const base = process.env.QA_BASE ?? 'http://127.0.0.1:4321';
mkdirSync(outDir, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.reducedMotion(mode === 'full');
for (const size of sizes.split(',')) {
  const [width, height] = size.split('x').map(Number);
  await page.viewport(width, height);
  for (const path of paths.split(',')) {
    await page.viewport(width, height);
    await page.goto(base + path);
    if (mode !== 'full') await new Promise((resolve) => setTimeout(resolve, 1400));
    const name = `${path.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home'}_${width}${mode === 'full' ? '_full' : ''}.png`;
    writeFileSync(join(outDir, name), await page.screenshot({ fullPage: mode === 'full' }));
    console.log(name);
  }
}
await browser.close();

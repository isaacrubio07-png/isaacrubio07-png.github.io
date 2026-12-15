// Internal QA: screenshot of the viewport after scrolling a selector to the top. Usage:
//   node scripts/shot-el.mjs OUT_DIR WIDTHxHEIGHT PATH#selector[,PATH#selector…]
// Example: node scripts/shot-el.mjs out 1440x900 '/research/#computational,/#direction'
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './lib/cdp.mjs';

const [outDir, size, targets] = process.argv.slice(2);
const base = process.env.QA_BASE ?? 'http://127.0.0.1:4321';
const [width, height] = size.split('x').map(Number);
mkdirSync(outDir, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.reducedMotion(true);
await page.viewport(width, height);
for (const target of targets.split(',')) {
  const [path, sel] = target.split('#');
  await page.goto(base + path);
  await page.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel ? '#' + sel : 'body')}) ?? document.querySelector(${JSON.stringify(sel ?? 'body')}); if (e) window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 72); })()`);
  await new Promise((resolve) => setTimeout(resolve, 500));
  const name = `${(path.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home')}_${sel ?? 'top'}_${width}.png`;
  writeFileSync(join(outDir, name), await page.screenshot());
  console.log(name);
}
await browser.close();

// Text contrast audit (WCAG 2.2 AA) over the built site served at QA_BASE (default http://127.0.0.1:4321).
// Unlike axe, it also resolves text that sits on navy sections drawn with a background image (the grid): for each
// element with its own visible text it walks up to the first ancestor with an opaque background colour and blends
// any translucent layers on the way. Text with opacity, gradients clipped to text, or over photos is listed as
// "unresolved" for manual review instead of being declared compliant.
// Usage: node scripts/qa-contrast.mjs [WIDTH]   → exit code 1 if any text fails.
import { launch } from './lib/cdp.mjs';

const base = process.env.QA_BASE ?? 'http://127.0.0.1:4321';
const width = Number(process.argv[2] ?? 1440);
const routes = [
  '/', '/research/', '/leadership/', '/publications/', '/engineering/', '/engineering/document-automation/',
  '/engineering/seguria/', '/engineering/briga-sales-os/', '/engineering/residential-visualization/', '/about/', '/cv/',
  '/contact/', '/404/',
];

const probe = `(() => {
  const parse = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const blend = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const out = [];
  let checked = 0; let min = { ratio: 99, text: '' };
  const els = Array.from(document.querySelectorAll('body *')).filter((el) => {
    if (el.closest('svg, [aria-hidden="true"], .visually-hidden, details:not([open])')) return false;
    const own = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!own) return false;
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  });
  for (const el of els) {
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    let layers = []; let node = el; let unresolved = '';
    while (node && node.nodeType === 1) {
      const ns = getComputedStyle(node);
      if (parseFloat(ns.opacity) < 1) unresolved = 'opacity';
      if (ns.backgroundClip === 'text' || ns.webkitBackgroundClip === 'text') unresolved = 'background-clip:text';
      const bg = parse(ns.backgroundColor);
      if (bg && bg.a > 0) { layers.push(bg); if (bg.a >= 1) break; }
      else if (ns.backgroundImage && ns.backgroundImage.includes('url(')) { unresolved = 'image'; }
      node = node.parentElement;
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (const layer of layers.reverse()) bg = blend(layer, bg);
    const text = blend(fg, bg);
    const size = parseFloat(s.fontSize); const bold = parseInt(s.fontWeight, 10) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const need = large ? 3 : 4.5;
    const value = ratio(text, bg);
    checked++;
    if (value / need < min.ratio / (min.need || 1)) min = { ratio: +value.toFixed(2), need, text: el.textContent.trim().slice(0, 40), color: s.color };
    if (unresolved) { out.push({ kind: 'unresolved', why: unresolved, text: el.textContent.trim().slice(0, 50), ratio: +value.toFixed(2) }); continue; }
    if (value < need) out.push({ kind: 'fail', ratio: +value.toFixed(2), need, size, color: s.color,
      tag: el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0], text: el.textContent.trim().slice(0, 60) });
  }
  out.push({ kind: 'stats', checked, min });
  return out;
})()`;

const browser = await launch();
const page = await browser.newPage();
await page.reducedMotion(true);
await page.viewport(width, 900);
let fails = 0;
let unresolved = 0;
for (const route of routes) {
  await page.goto(base + route);
  const result = await page.evaluate(probe);
  const f = result.filter((r) => r.kind === 'fail');
  const u = result.filter((r) => r.kind === 'unresolved');
  fails += f.length;
  unresolved += u.length;
  const st = result.find((r) => r.kind === 'stats');
  console.log(`${route}: ${st.checked} text elements · ${f.length} fail(s) · ${u.length} unresolved · lowest ${st.min.ratio}:1 (needs ${st.min.need}) "${st.min.text}"`);
  for (const r of f) console.log(`  FAIL ${r.ratio} < ${r.need}  ${r.tag}  ${r.color}  "${r.text}"`);
  for (const r of u.slice(0, 4)) console.log(`  check (${r.why}, computed ${r.ratio}) "${r.text}"`);
}
await browser.close();
console.log(`\nTotal: ${fails} fail(s), ${unresolved} unresolved for manual review.`);
process.exit(fails ? 1 : 0);

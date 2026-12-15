// Interaction QA over the served build: video playback, CV download, keyboard entry, BibTeX copy button,
// and the bytes each page transfers on first load (mobile viewport).
import { launch } from './lib/cdp.mjs';

const base = process.env.QA_BASE ?? 'http://127.0.0.1:4321';
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });
const browser = await launch();
const page = await browser.newPage();

// Video: not autoplaying, muted, no preload; plays when asked.
await page.viewport(1440, 900);
await page.goto(`${base}/engineering/residential-visualization/`);
const before = await page.evaluate(`(() => { const v = document.querySelector('video'); return { paused: v.paused, muted: v.muted, preload: v.preload, controls: v.controls, autoplay: v.autoplay }; })()`);
check('video does not autoplay and has controls', before.paused && !before.autoplay && before.controls, JSON.stringify(before));
check('video is muted and not preloaded', before.muted && before.preload === 'none');
const played = await page.evaluate(`(async () => { const v = document.querySelector('video'); await v.play(); await new Promise((r) => setTimeout(r, 2000)); const t = v.currentTime; v.pause(); return { t, w: v.videoWidth, h: v.videoHeight, d: v.duration }; })()`);
check('video plays', played.t > 1 && played.w === 1280, JSON.stringify(played));

// CV download.
const pdf = await fetch(`${base}/cv/h-isaac-rubio-cv.pdf`);
check('CV PDF downloads', pdf.ok && (pdf.headers.get('content-type') ?? '').includes('pdf'), `${pdf.status} ${pdf.headers.get('content-type')}`);
await page.goto(`${base}/cv/`);
const dl = await page.evaluate(`Array.from(document.querySelectorAll('a[download]')).map((a) => a.getAttribute('href'))`);
check('CV page offers the PDF', dl.includes('/cv/h-isaac-rubio-cv.pdf'), dl.join(', '));

// Keyboard: the first Tab reaches the skip link, which moves focus to main content.
await page.goto(`${base}/`);
const key = async (k, code, vk) => {
  await page.call('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk });
  await page.call('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
};
await key('Tab', 'Tab', 9);
const first = await page.evaluate(`document.activeElement.textContent.trim()`);
check('first Tab focuses the skip link', first === 'Skip to content', first);
const ring = await page.evaluate(`getComputedStyle(document.activeElement).transform !== 'matrix(1, 0, 0, 1, 0, -200%)'`);
check('skip link becomes visible on focus', ring);
await key('Enter', 'Enter', 13);
await new Promise((r) => setTimeout(r, 200));
const after = await page.evaluate(`document.activeElement.id || location.hash`);
check('skip link moves focus to main', after === 'main' || after === '#main', after);
await key('Tab', 'Tab', 9);
const outline = await page.evaluate(`(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; })()`);
check('focused links show an outline', outline.startsWith('solid'), outline);

// BibTeX copy button is offered where the clipboard API exists.
await page.goto(`${base}/publications/`);
const copy = await page.evaluate(`(() => { const b = document.querySelector('[data-copy]'); return { hidden: b.hidden, secure: isSecureContext }; })()`);
check('BibTeX copy button is shown', !copy.hidden, JSON.stringify(copy));

// Page weight on first load at 390 px.
await page.viewport(390, 844);
for (const route of ['/', '/research/', '/engineering/residential-visualization/', '/cv/']) {
  await page.call('Network.clearBrowserCache');
  await page.goto(base + route);
  await page.evaluate(`new Promise((r) => setTimeout(r, 600))`);
  const weight = await page.evaluate(`(() => { const e = performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation')); return Math.round(e.reduce((s, x) => s + (x.encodedBodySize || 0), 0) / 1024); })()`);
  const lcp = await page.evaluate(`new Promise((r) => new PerformanceObserver((l) => { const e = l.getEntries(); r(Math.round(e[e.length - 1].startTime)); }).observe({ type: 'largest-contentful-paint', buffered: true }))`);
  check(`${route} first-screen weight under 600 KB`, weight < 600, `${weight} KB, LCP ${lcp} ms (local)`);
}

await browser.close();
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`interaction QA: ${results.length} checks, ${failed} failed`);
process.exit(failed ? 1 : 0);

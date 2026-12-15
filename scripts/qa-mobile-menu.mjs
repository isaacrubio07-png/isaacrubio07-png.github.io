// Mobile menu QA (V3.2.1) in Chromium: run with the preview server up (npm run preview), or QA_BASE=<url>.
// Checks, at iPhone sizes in portrait and landscape: the panel fills the screen under the bar, every option is
// reachable, Close stays visible, the page behind is locked and inert, Escape and Tab behave, the scroll position
// returns on close, links close the menu, and the accessibility tree reports the expanded state.
// The same checks were run in WebKit with Playwright outside this repository (see the release documentation).
import { launch } from './lib/cdp.mjs';

const base = (process.env.QA_BASE ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
const sizes = [[320, 568], [375, 667], [390, 844], [393, 852], [402, 874], [430, 932], [440, 956]];
const views = [...sizes.map(([w, h]) => [w, h, 'portrait']), ...sizes.map(([w, h]) => [h, w, 'landscape'])];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await launch();
const page = await browser.newPage();
let failures = 0;
const check = (ok, message) => {
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${message}`);
};
const key = async (k, code, keyCode) => {
  const text = k === 'Enter' ? '\r' : undefined;
  await page.call('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: keyCode, text });
  await page.call('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: keyCode });
};
const tapToggle = async () => {
  const box = await page.evaluate(
    `(() => { const b = document.querySelector('summary.menu__toggle').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`,
  );
  for (const type of ['touchStart', 'touchEnd'])
    await page.call('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: box[0], y: box[1] }] });
};

await page.call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
for (const [w, h, o] of views) {
  const tag = `${w}x${h} ${o}`;
  await page.viewport(w, h, { mobile: true, scale: 2 });
  await page.goto(`${base}/research/`);
  await page.evaluate('window.scrollTo(0, 1500)');
  await sleep(200);
  const y0 = await page.evaluate('window.scrollY');
  await tapToggle();
  await sleep(900);
  const s = await page.evaluate(`(() => {
    const hit = (el) => { const b = el.getBoundingClientRect(); const t = document.elementFromPoint(b.x + Math.min(30, b.width / 2), b.y + b.height / 2); return !!t && el.contains(t); };
    const panel = document.querySelector('.menu__panel').getBoundingClientRect();
    const reach = [];
    for (const a of document.querySelectorAll('.menu__link')) {
      a.scrollIntoView({ block: 'nearest' });
      const b = a.getBoundingClientRect();
      reach.push(hit(a) && b.top >= 0 && b.bottom <= innerHeight && b.height >= 44);
    }
    document.querySelector('.menu__panel').scrollTop = 0;
    return {
      open: document.querySelector('.menu').open, top: Math.round(panel.top), bottom: Math.round(panel.bottom), vh: innerHeight,
      close: hit(document.querySelector('summary.menu__toggle')), reach,
      locked: getComputedStyle(document.body).position === 'fixed', inert: document.querySelector('main').inert && document.querySelector('footer').inert,
      overflowX: document.documentElement.scrollWidth > innerWidth,
    };
  })()`);
  check(s.open && s.top <= 70 && s.bottom === s.vh, `${tag}: panel fills the screen under the bar (${s.top}–${s.bottom}/${s.vh})`);
  check(s.reach.length === 7 && s.reach.every(Boolean), `${tag}: all options reachable with ≥ 44 px targets`);
  check(s.close && s.locked && s.inert && !s.overflowX, `${tag}: Close visible; page behind locked and inert; no horizontal overflow`);
  await key('Escape', 'Escape', 27);
  await sleep(250);
  const after = await page.evaluate(`({ open: document.querySelector('.menu').open, y: scrollY, focus: document.activeElement.matches('summary.menu__toggle'), inert: document.querySelector('main').inert })`);
  check(!after.open && Math.abs(after.y - y0) <= 1 && after.focus && !after.inert, `${tag}: Escape closes, returns focus and scroll (${y0} → ${after.y})`);
}

// Accessibility tree, keyboard order and closing on navigation (390 × 844).
await page.viewport(390, 844, { mobile: true, scale: 2 });
await page.goto(`${base}/`);
await page.call('Accessibility.enable');
const expanded = async () => {
  const { nodeId } = await page.call('DOM.querySelector', {
    nodeId: (await page.call('DOM.getDocument')).root.nodeId,
    selector: 'summary.menu__toggle',
  });
  const { nodes } = await page.call('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
  return nodes[0]?.properties?.find((p) => p.name === 'expanded')?.value?.value;
};
check((await expanded()) === false, 'accessibility: the toggle reports collapsed');
await page.evaluate(`document.querySelector('summary.menu__toggle').focus()`);
await key('Enter', 'Enter', 13);
await sleep(800);
check((await expanded()) === true, 'accessibility: the toggle reports expanded when open');
const order = [];
for (let i = 0; i < 9; i++) {
  await key('Tab', 'Tab', 9);
  order.push(await page.evaluate(`(() => { const a = document.activeElement; return a.closest('header') ? (a.textContent || '').trim().replace(/\\s+/g, ' ').replace(/^\\d+ /, '').slice(0, 12) : 'OUTSIDE ' + a.tagName; })()`));
}
check(order.every((x) => !x.startsWith('OUTSIDE') || x === 'OUTSIDE BODY'), `keyboard: Tab stays in the bar and the menu (${order.join(' › ')})`);
check(order.includes('Contact') && order.includes('Research'), 'keyboard: every option is reachable with Tab');
await key('Escape', 'Escape', 27);
await sleep(200);
check(!(await page.evaluate(`document.querySelector('.menu').open`)), 'keyboard: Escape closes');
await tapToggle();
await sleep(800);
const loaded = page.waitFor('Page.loadEventFired');
await page.evaluate(`[...document.querySelectorAll('.menu__link')].find((a) => a.textContent.includes('About')).click()`);
await loaded;
await sleep(300);
const nav = await page.evaluate(`({ path: location.pathname, open: document.querySelector('.menu').open, lock: document.documentElement.classList.contains('menu-open') })`);
check(nav.path === '/about/' && !nav.open && !nav.lock, 'navigation: a menu link opens the page with the menu closed');

// Desktop keeps its navigation bar.
await page.viewport(1440, 900, { mobile: false, scale: 1 });
await page.goto(`${base}/`);
check(await page.evaluate(`getComputedStyle(document.querySelector('.primary-nav')).display === 'flex' && getComputedStyle(document.querySelector('.menu')).display === 'none'`), 'desktop: the primary navigation is shown and the mobile menu hidden');

await browser.close();
console.log(`\nmobile menu QA: ${failures} failure(s)`);
process.exit(failures ? 1 : 0);

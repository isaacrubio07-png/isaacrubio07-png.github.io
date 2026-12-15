// Integrity tests over the compiled site (dist/). Run after "npm run build": npm test
// Confidential terms are checked by scripts/privacy_audit.py against a private list that never enters this repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(import.meta.dirname, '../dist');
// Same switch as the build: the launch build (PUBLIC_INDEXING=true) is indexable and prints the site address in the CV.
const launch = process.env.PUBLIC_INDEXING === 'true';
const routes = [
  '/', '/research/', '/leadership/', '/publications/', '/engineering/', '/engineering/document-automation/',
  '/engineering/seguria/', '/engineering/briga-sales-os/', '/engineering/residential-visualization/', '/about/', '/cv/',
  '/contact/',
];
const fileFor = (route) => join(dist, route, 'index.html');
const html = Object.fromEntries(routes.map((route) => [route, readFileSync(fileFor(route), 'utf8')]));
const text = (page) =>
  page
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/ /g, ' ')
    .replace(/\s+/g, ' ');
const allText = Object.fromEntries(routes.map((route) => [route, text(html[route])]));
const meta = (page, attr, name) => page.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];

test('every route and the 404 page are built', () => {
  for (const route of routes) assert.ok(existsSync(fileFor(route)), route);
  assert.ok(existsSync(join(dist, '404.html')), '404.html');
});

test('old project addresses redirect to the engineering pages', () => {
  const redirects = {
    '/projects/': '/engineering/',
    '/projects/briga-studio/': '/engineering/briga-sales-os/',
    '/projects/mecapp/': '/engineering/',
    '/engineering/mecapp/': '/engineering/',
  };
  for (const [from, to] of Object.entries(redirects)) {
    const page = readFileSync(fileFor(from), 'utf8');
    assert.ok(page.includes(`content="0;url=${to}"`), `${from} -> ${to}`);
    assert.ok(page.includes('name="robots" content="noindex"'), `${from} noindex`);
  }
  // V3.1: the former name of the residential visualization is in the private blocklist (privacy_audit.py), which
  // also catches it in any built file name referenced by a page.
});

test('internal links and assets resolve, including in-page anchors', () => {
  const pages = { ...html, '/404.html': readFileSync(join(dist, '404.html'), 'utf8') };
  const ids = Object.fromEntries(
    Object.entries(pages).map(([route, page]) => [route, new Set([...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]),
  );
  for (const [route, page] of Object.entries(pages)) {
    for (const [, url] of page.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(url)) continue;
      const [pathWithQuery, hash] = url.split('#');
      const path = pathWithQuery.split('?')[0];
      const target = path === '' ? route : path;
      if (path !== '') {
        const file = target.endsWith('/') ? join(dist, target, 'index.html') : join(dist, target);
        assert.ok(existsSync(file), `${route} links to missing ${url}`);
      }
      if (hash) {
        assert.ok(ids[target]?.has(hash), `${route} links to missing anchor ${url}`);
      }
    }
    for (const [, set] of page.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of set.split(',')) {
        const src = candidate.trim().split(' ')[0];
        assert.ok(existsSync(join(dist, src)), `${route} srcset missing ${src}`);
      }
    }
  }
});

test('no empty links, placeholder text or telephone links', () => {
  for (const [route, page] of Object.entries(html)) {
    assert.ok(!/href="#?"/.test(page), `${route} has an empty link`);
    assert.ok(!/href="tel:/.test(page), `${route} has a telephone link`);
    assert.ok(!/lorem ipsum|TODO|TBD|\{\{|placeholder text|coming soon/i.test(allText[route]), `${route} has placeholder text`);
    // The address is printed only in the launch build, never in a development CV.
    if (!launch) assert.ok(!/isaacrubio07-png\.github\.io/.test(allText[route]), `${route} shows the site address as text`);
  }
});

test('titles and descriptions are unique and within length; no institution in titles', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [route, page] of Object.entries(html)) {
    const title = page.match(/<title>([^<]*)<\/title>/)?.[1].replace(/&amp;/g, '&') ?? '';
    const description = meta(page, 'name', 'description') ?? '';
    assert.ok(title.length > 0 && title.length <= 60, `${route} title length ${title.length}`);
    assert.ok(description.length > 0 && description.length <= 160, `${route} description length ${description.length}`);
    assert.ok(!/Harvard|Massachusetts General|San Diego|UCSD|UABC|MGH/i.test(title), `${route} title names an institution`);
    titles.add(title);
    descriptions.add(description);
    assert.ok(/<link rel="canonical" href="https?:\/\/[^"]+"/.test(page), `${route} canonical`);
    assert.ok(meta(page, 'property', 'og:image'), `${route} og:image`);
    assert.equal((page.match(/<h1[\s>]/g) ?? []).length, 1, `${route} has one h1`);
  }
  assert.equal(titles.size, routes.length);
  assert.equal(descriptions.size, routes.length);
});

test('indexing follows PUBLIC_INDEXING (off unless the launch build)', () => {
  for (const [route, page] of Object.entries(html)) {
    assert.equal(meta(page, 'name', 'robots'), launch ? 'index, follow' : 'noindex, nofollow', route);
  }
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  if (launch) assert.match(robots, /Sitemap: https:\/\/isaacrubio07-png\.github\.io\/sitemap\.xml/);
  else assert.match(robots, /Disallow: \//);
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, routes.length);
});

test('fixed public formulations are present', () => {
  const site = Object.values(allText).join(' ');
  const required = [
    'H. Isaac Rubio',
    'Medicine. Computational Biology. AI for Science.',
    'Medical Student · Biomedical Researcher · Technology Founder',
    'Medical student and biomedical researcher, training at the interface of experimental biology and machine learning.',
    'MD Student Research Intern',
    'Lagier-Tourenne Laboratory, Department of Neurology',
    'The title is the one given by the host department. My medical training is at UABC.',
    'Undergraduate Research Volunteer',
    'Cleveland Laboratory, Department of Cellular and Molecular Medicine',
    'Preliminary · scientific review pending',
    'Results, candidate proteins and code are not public.',
    'Co-author (8th of 19 authors). Published as Hugo Isaac Rubio-Lara.',
    '10.1073/pnas.2502294122',
    'In development · tested locally · not deployed',
    'MECAPP is not a commercial platform in operation.',
    'I am not an architect.',
    'Co-Founder & Director',
    'Screens show fictitious demonstration data.',
    'Course project · not a published study',
    'is not an independent measure of accuracy',
    'Baja California State Youth Award',
    'Not my part',
  ];
  for (const phrase of required) assert.ok(site.includes(phrase), `missing: ${phrase}`);
  for (const level of ['Performed independently', 'Under supervision or with the team', 'Exposure']) {
    assert.ok(allText['/research/'].includes(level), `research level: ${level}`);
  }
});

test('leadership figures and community work keep their limits', () => {
  const page = allText['/leadership/'];
  assert.ok(page.includes('as reported by the program’s founders'), 'SBF figures carry their source');
  assert.ok(!/\d[\d,]*\s+patients/i.test(Object.values(allText).join(' ')), 'no patient counts');
  // MXN amounts or funding figures are never published.
  assert.ok(!/\bMXN\b|\$\s?\d/.test(Object.values(allText).join(' ')), 'no monetary figures');
});

test('the MGH case names no protein, gene target or result', () => {
  const mgh = html['/research/'].match(/<article class="rc" id="mgh"[\s\S]*?<\/article>/)?.[0] ?? '';
  assert.ok(mgh.length > 1000, 'MGH case study found');
  // The general ALS biology of the published UCSD study stays in the UCSD case; the MGH work is unpublished.
  assert.ok(!/TDP-?43|STMN2|stathmin/i.test(text(mgh)), 'MGH case mentions a specific protein');
});

test('claims the owner must not make are absent', () => {
  const site = Object.values(allText).join(' ');
  const forbidden = [
    /\bPh\.?D\.? (candidate|student)\b/i, /\bPrincipal Investigator\b/i, /\bprofessor\b/i, /\bsenior software engineer\b/i,
    /\bM\.D\.,|\bMD, /, /\bDr\. Isaac\b/i, /\bphysician\b/i,
    /\bcitations?:\s*\d/i, /\bh-index\b/i, /\bimpact factor\b/i, /\bclients?:\s*\d/i, /\brevenue of\b/i,
    /\bMATCH (is|was) (built|implemented|live)\b/i, /\bHarvard scholarship\b/i, /\binvited (speaker|talk|lecture)\b/i,
    /\barchitect\b(?! is| was)(?<!not an architect)/i, /\binfallible\b|\berror-free\b/i,
  ];
  for (const rx of forbidden) assert.ok(!rx.test(site), `forbidden claim: ${rx}`);
});

test('structured data follows the identity rules', () => {
  const blocks = Object.values(html).flatMap((page) =>
    [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])),
  );
  const people = blocks.flatMap((b) => (b['@type'] === 'Person' ? [b] : b.mainEntity ? [b.mainEntity] : []));
  assert.ok(people.length >= 2);
  for (const person of people) {
    for (const key of ['jobTitle', 'worksFor', 'alumniOf', 'birthDate', 'telephone']) assert.ok(!(key in person), key);
    assert.deepEqual(person.sameAs, ['https://www.linkedin.com/in/h-isaac-rubio-02b8a4340']);
    assert.equal(person.affiliation.alternateName, 'UABC');
  }
  const article = blocks.find((b) => b['@type'] === 'ScholarlyArticle');
  assert.equal(article.author.length, 19);
  assert.equal(article.author[7].name, 'Hugo Isaac Rubio-Lara');
});

test('images carry alt text and dimensions; the CV PDF and media exist', () => {
  for (const [route, page] of Object.entries(html)) {
    for (const [tag] of page.matchAll(/<img\b[^>]*>/g)) {
      assert.ok(/\salt(="|[\s>])/.test(tag), `${route} img without alt`); // empty alt marks decorative images
      assert.ok(/\swidth="\d+"/.test(tag) && /\sheight="\d+"/.test(tag), `${route} img without dimensions`);
    }
  }
  const pdf = join(dist, 'cv/h-isaac-rubio-cv.pdf');
  assert.ok(existsSync(pdf) && statSync(pdf).size > 20_000, 'CV PDF');
  assert.equal(readFileSync(pdf).subarray(0, 5).toString(), '%PDF-');
  assert.ok(existsSync(join(dist, 'media/residential-walkthrough.mp4')));
  assert.ok(existsSync(join(dist, 'og/default.jpg')));
});

test('public assets stay within budget and the build has no source maps', () => {
  let total = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const info = statSync(path);
      if (info.isDirectory()) walk(path);
      else {
        total += info.size;
        assert.ok(!name.endsWith('.map'), `source map ${path}`);
      }
    }
  };
  walk(dist);
  assert.ok(total < 50 * 1024 * 1024, `dist is ${(total / 1048576).toFixed(1)} MB`);
});

test('mobile menu: the header is not a containing block for the fixed panel (V3.2.1)', () => {
  // A filter, backdrop-filter, transform, perspective or contain on the header makes it the containing block of
  // position: fixed descendants; on iPhone the menu panel then shrank to the header's height.
  const assets = join(dist, '_astro');
  const css = [
    ...Object.values(html).flatMap((page) => [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])),
    ...(existsSync(assets) ? readdirSync(assets).filter((n) => n.endsWith('.css')).map((n) => readFileSync(join(assets, n), 'utf8')) : []),
  ].join('\n');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, sel]) =>
    sel.split(',').some((s) => /^\s*(html\.menu-open\s+)?\.site-header(\[data-astro-cid-[\w-]+\])?\s*$/.test(s)),
  );
  assert.ok(rules.length > 0, 'header rule found');
  for (const [, sel, body] of rules)
    assert.doesNotMatch(body, /(^|;)\s*(-webkit-)?(backdrop-filter|filter|transform|perspective|contain|will-change)\s*:/, sel.trim());
  const page = html['/'];
  assert.match(page, /<summary[^>]*aria-controls="mobile-menu"/);
  assert.match(page, /<nav[^>]*id="mobile-menu"/);
});

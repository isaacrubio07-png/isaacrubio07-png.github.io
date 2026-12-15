// CV PDF: prints the built /cv/ page with its print styles. Needs the site served locally
// (npm run build && npm run preview), then: npm run cv:pdf, and build again so the PDF is copied to dist/.
// Output: public/cv/h-isaac-rubio-cv.pdf. The PDF carries the page title and no local paths.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { launch } from './lib/cdp.mjs';

const root = resolve(import.meta.dirname, '..');
const base = process.env.QA_BASE ?? 'http://127.0.0.1:4321';
const out = join(root, 'public/cv/h-isaac-rubio-cv.pdf');

try {
  const response = await fetch(`${base}/cv/`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch (error) {
  console.error(`The site is not being served at ${base} (${error.message}). Run "npm run build" and "npm run preview" first.`);
  process.exit(1);
}

/**
 * Replaces the document information dictionary through a standard incremental update:
 * a new Info object, a one-entry cross-reference section and a trailer that points back to the original.
 */
function withInfo(pdf) {
  const text = pdf.toString('latin1');
  const size = Number(/\/Size (\d+)/.exec(text.slice(text.lastIndexOf('trailer')))?.[1]);
  const rootRef = /\/Root (\d+ \d+ R)/.exec(text.slice(text.lastIndexOf('trailer')))?.[1];
  const prev = Number(/startxref\s+(\d+)/.exec(text.slice(text.lastIndexOf('startxref')))?.[1]);
  if (!size || !rootRef || !prev) throw new Error('Unexpected PDF structure: cannot add document information.');
  const now = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const info =
    `${size} 0 obj\n<</Title (H. Isaac Rubio - CV) /Author (H. Isaac Rubio) /Subject (Academic CV)` +
    ` /Creator (H. Isaac Rubio website) /Producer (Skia/PDF) /CreationDate (D:${now}Z) /ModDate (D:${now}Z)>>\nendobj\n`;
  const offset = pdf.length + 1;
  const xref = `xref\n0 1\n0000000000 65535 f \n${size} 1\n${String(offset).padStart(10, '0')} 00000 n \n`;
  const trailer = `trailer\n<</Size ${size + 1} /Root ${rootRef} /Info ${size} 0 R /Prev ${prev}>>\nstartxref\n${offset + info.length}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from('\n' + info + xref + trailer, 'latin1')]);
}

const browser = await launch();
const page = await browser.newPage();
try {
  await page.call('Emulation.setEmulatedMedia', { media: 'print' });
  await page.viewport(816, 1056, { mobile: false });
  await page.goto(`${base}/cv/`);
  const pdf = await page.pdf({
    printBackground: false,
    preferCSSPageSize: true,
    displayHeaderFooter: false,
    generateDocumentOutline: false,
    generateTaggedPDF: true,
  });
  mkdirSync(join(root, 'public/cv'), { recursive: true });
  writeFileSync(out, withInfo(pdf));
  console.log(`public/cv/h-isaac-rubio-cv.pdf ${(pdf.length / 1024).toFixed(0)} KB`);
} finally {
  await browser.close();
}

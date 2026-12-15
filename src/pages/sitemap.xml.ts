// sitemap.xml, generated from the page list without an extra dependency.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const cases = (await getCollection('projects')).filter((entry) => entry.data.kind === 'case').sort((a, b) => a.data.order - b.data.order);
  const paths = [
    '/',
    '/research/',
    '/leadership/',
    '/publications/',
    '/engineering/',
    ...cases.map((entry) => `/engineering/${entry.id}/`),
    '/about/',
    '/cv/',
    '/contact/',
  ];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).toString()}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

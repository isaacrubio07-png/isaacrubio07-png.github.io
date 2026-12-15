// robots.txt. While PUBLIC_INDEXING is not "true" the whole site asks not to be crawled.
import type { APIRoute } from 'astro';
import { indexable } from '@/utils/site';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('/sitemap.xml', site).toString();
  const body = indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`
    : `# Development build: indexing is disabled.\nUser-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

import { defineConfig } from 'astro/config';

// Hosting (decided by the owner, V3): GitHub Pages, user site, no custom domain.
// The repository must be named "isaacrubio07-png.github.io" so that the site is served at the root ("/"):
// every internal link is root-relative, so `base` stays "/". A project repository (served under
// "/<repository>/") is NOT supported without changing the links.
// SITE_URL may override the address (for example in a test build); PUBLIC_INDEXING controls robots and noindex.
const site = process.env.SITE_URL || 'https://isaacrubio07-png.github.io';

export default defineConfig({
  site,
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4321 },
  vite: { build: { sourcemap: false } },
  // V3: "Projects" became "Engineering". GitHub Pages has no server redirects, so Astro writes a small HTML page
  // with a meta refresh and a canonical link at each old address.
  // V3.1: MECAPP lost its case page, so both of its addresses lead to Engineering. The old address of the
  // residential visualization is not kept: its name pointed to a location, and it was never published (D-097).
  redirects: {
    '/projects/': '/engineering/',
    '/projects/briga-studio/': '/engineering/briga-sales-os/',
    '/projects/mecapp/': '/engineering/',
    '/engineering/mecapp/': '/engineering/',
  },
});

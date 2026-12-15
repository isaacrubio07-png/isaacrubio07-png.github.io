# Deployment and maintenance — GitHub Pages

Status: **published** (December 2026) at `https://isaacrubio07-png.github.io/` from the public repository
`isaacrubio07-png/isaacrubio07-png.github.io`, which holds a clean tree, never the working history.
Every deployment still needs the owner's authorization.

Target: `https://isaacrubio07-png.github.io/` (GitHub user site, free plan, HTTPS automatic on `github.io`).
No custom domain, no paid service.

## How the build is configured

| Item | Value |
|---|---|
| `site` | `https://isaacrubio07-png.github.io` (`SITE_URL`, set in `astro.config.mjs` and in the workflow) |
| `base` | `/` — a user site is served from the domain root, and every internal link is root-relative |
| Output | static, `trailingSlash: 'always'`, directory format (`/research/index.html`) |
| Indexing | off unless `PUBLIC_INDEXING=true`: pages carry `noindex, nofollow`, `robots.txt` says `Disallow: /` |
| Redirects | `/projects/…` and `/engineering/mecapp/` → `/engineering/…` as static meta-refresh pages with `noindex` and a canonical link |
| 404 | `dist/404.html`, served by GitHub Pages for unknown paths |
| Source maps | none in the build (checked by the tests) |

## The workflow

`.github/workflows/deploy.yml` runs **only by hand** (Actions → *Deploy to GitHub Pages* → *Run workflow*), only in
the repository `isaacrubio07-png/isaacrubio07-png.github.io`, with read-only repository permissions and Pages write
permission for the deploy job alone. It runs `astro check`, the build and the integrity tests before uploading.
The input `public_indexing` stays `false` until the launch. Actions are pinned to commit SHAs:
`actions/checkout` v7.0.1, `withastro/action` v6.1.4, `actions/deploy-pages` v5.0.1.

The privacy audit is not run in CI because its blocklist is private; run `npm run privacy` locally before every
deployment.

## First publication (owner)

1. Complete the pre-deployment checklist in the documentation project.
2. Publish a **clean tree**, not this repository's history: create the public repository
   `isaacrubio07-png.github.io` (public, empty), then push `main` from the prepared clean copy
   (one commit made with `git archive` of the release tag, kept apart from this working repository). Internal
   branches and tags stay local.
3. Repository *Settings → Pages → Build and deployment → Source: GitHub Actions*.
4. Run the workflow with `public_indexing = false`; check the live site (pages, CV download, video, 404, redirects).
5. For the launch: regenerate the CV PDF from a launch build if the PDF should carry the address
   (`PUBLIC_INDEXING=true npm run build`, `npm run preview`, `npm run cv:pdf`), commit, and run the workflow with
   `public_indexing = true`.

## Routine updates

Edit content (mastered in the documentation project), then `npm run verify`, `npm run qa:browser`,
`npm run qa:contrast`, `npm run qa:menu`, regenerate the CV PDF if the CV changed (from a launch build, so that it
prints the address), commit and tag, copy the tagged tree into the public copy, push `main`, and run the workflow
with **`public_indexing = true`** — a run with `false` takes the live site out of search engines again.

Mobile navigation (V3.2.1): the header must not carry `filter`, `backdrop-filter`, `transform`, `perspective`,
`contain` or `will-change`. Any of them makes it the containing block of the fixed menu panel, which then shrinks to
the header's height on iPhone. The translucent bar lives on `.site-header::before`; a test guards this.

## Limits to keep in mind

GitHub Pages: published site ≤ 1 GB, soft bandwidth limit 100 GB/month, deployments time out after 10 minutes.
Not for commercial transactions, e-commerce or SaaS; this site has no payments, forms or accounts.
On the free plan the repository must be public: everything in it is public, including its history.

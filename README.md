# H. Isaac Rubio — personal website

Static personal and academic website, built with Astro and TypeScript. **Version 3.0 — Light Scientific
Intelligence & Technical Evidence.** Local version: not deployed, and every page asks search engines not to index
it. Deployment to GitHub Pages is prepared but waits for the owner's authorization (`docs/DEPLOYMENT.md`).

Editorial sources, decisions and audits live in a separate, private documentation project (in Spanish): the public
copy is mastered there and transcribed here.

## Stack

Astro 7 (static output) · TypeScript (strict) · content collections with Zod schemas · hand-written CSS with
design tokens · self-hosted fonts (Space Grotesk, Inter, IBM Plex Mono; SIL OFL) · Phosphor icons (MIT, SVGs in
`src/assets/icons/`). No UI framework, no CSS framework, no database, no analytics, no cookies. JavaScript on the
page is limited to small inline enhancements (mobile menu, scroll reveals, the research question, the BibTeX copy
button); every page works without it.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server at http://127.0.0.1:4321 |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serves `dist/` at http://127.0.0.1:4321 |
| `npm run check` | Astro and TypeScript diagnostics |
| `npm test` | Integrity tests over `dist/` (routes, redirects, links, anchors, fixed formulations, metadata, indexing mode) |
| `npm run privacy` | Privacy audit of the source and of `dist/` (private blocklist kept outside the repo, paths, media metadata, hosts) |
| `npm run qa:browser` | Every route at 375, 390, 768, 1024, 1440 and 1920 px: overflow, console, requests, images, targets |
| `npm run qa:interactions` | Video playback, CV download, keyboard entry, BibTeX copy, page weight |
| `npm run qa:menu` | Mobile menu at iPhone sizes, portrait and landscape: full-height panel, every option reachable, scroll lock and restore, Escape, Tab, expanded state |
| `npm run qa:contrast` | WCAG text contrast on every page at 1440 and 375 px, resolving the real background |
| `npm run assets` | Rebuilds image derivatives from the originals (which are read, never modified); needs the private project |
| `npm run og` | Social preview image and touch icon |
| `npm run cv:pdf` | Prints `/cv/` to `public/cv/h-isaac-rubio-cv.pdf` (needs `npm run preview` running) |
| `npm run verify` | check + build + test + privacy |

Full refresh after a content change: `npm run build`, `npm run preview`, `npm run cv:pdf`, `npm run build`, then the
QA scripts.

## Configuration

| Variable | Default | Effect |
|---|---|---|
| `SITE_URL` | `https://isaacrubio07-png.github.io` | Canonical URLs, Open Graph, sitemap |
| `PUBLIC_INDEXING` | unset | Only `true` removes `noindex`, opens `robots.txt` and prints the site address in the CV. Launch build only |

## Structure

```text
src/
  content.config.ts   collection schemas (research, publications, projects)
  content/            research case studies, the publication, project entries (Markdown + frontmatter)
  data/               site copy (site.ts), engineering case studies (engineering.ts), image register (media.ts)
  layouts/            Base (head, metadata, structured data, header, footer)
  components/         Header, Footer, Section, PageHeader, ResearchCase, Loop, Flow, Arch, ProjectCard, Figure,
                      Img, Status, FactList, QuestionReveal, BrandMark, LinkedInLink, Icon
  pages/              home, research, leadership, publications, engineering (+ four case studies), about, cv,
                      contact, 404, robots.txt, sitemap.xml; /projects/* and /engineering/mecapp/ redirect
  styles/             tokens.css, fonts.css, global.css
  assets/             image derivatives (no metadata), official brand files, icons
public/               favicon, touch icon, social image, CV PDF, video excerpt and poster
scripts/              asset pipeline, social image, CV PDF, privacy audit, browser QA (own CDP client, no deps)
tests/                node:test integrity tests over dist/
.github/workflows/    manual GitHub Pages deployment (disabled until authorized; see docs/DEPLOYMENT.md)
```

## Rules that the code enforces

- Only content approved in the private content register is transcribed into `src/`.
- Confidential terms are listed in a private file and never enter this repository.
- Screens of software show fictitious data and say so; the publication is linked (DOI, PubMed, PMC), never hosted.
- Institutional names appear as text; only the owner's own brand and LinkedIn's [in] logo (as a profile link, per
  LinkedIn's brand rules) are shown as marks.
- Images are derivatives without metadata; originals are never copied or modified.

## Licences

Fonts: SIL Open Font License 1.1 (Fontsource packages). Icons: Phosphor, MIT (`src/assets/icons/PHOSPHOR_LICENSE.txt`).
BRIGA Studio mark: © BRIGA Studio. LinkedIn [in] logo: trademark of LinkedIn Corporation, used under its brand
guidelines. Site content and photographs: © H. Isaac Rubio, all rights reserved.

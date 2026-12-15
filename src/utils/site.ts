// Indexing and canonical URL switches. Both come from the environment at build time.

/** True only when the production deployment sets PUBLIC_INDEXING=true. Default: the site asks not to be indexed. */
export const indexable: boolean = import.meta.env.PUBLIC_INDEXING === 'true';

export function absoluteUrl(path: string, site: URL | undefined): string {
  return new URL(path, site ?? 'https://isaacrubio07-png.github.io').toString();
}

export function pageTitle(title: string, isHome = false): string {
  return isHome ? title : `${title} — H. Isaac Rubio`;
}

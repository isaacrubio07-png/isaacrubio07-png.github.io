/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  /** "true" solo en el despliegue de producción autorizado. Cualquier otro valor mantiene noindex. */
  readonly PUBLIC_INDEXING?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

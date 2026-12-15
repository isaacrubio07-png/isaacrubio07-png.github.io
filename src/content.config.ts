// Typed content collections. Editorial master: the private documentation project (03_CONTENT/).
// Only content with status APPROVED_PRELIMINARY in PUBLIC_CONTENT_REGISTER.json is transcribed here.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Closed vocabulary of status labels (INFORMATION_ARCHITECTURE.md). */
const status = z.enum([
  'Operating company',
  'In development · tested locally · not deployed',
  'Interactive prototype · market validation',
  'Completed exercise · conceptual visualization',
  'Collaborative project',
  'Open-source learning tool',
  'Preliminary · scientific review pending',
  'Planned concept · not built',
  // V3.1
  'Course project · not a published study',
  'Internal tool · in use',
  'In development with partners',
]);

const research = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/research' }),
  schema: z.object({
    order: z.number(),
    anchor: z.string(),
    kind: z.enum(['position', 'project']),
    institution: z.string(),
    shortName: z.string(),
    unit: z.string().optional(),
    title: z.string(),
    titleNote: z.string().optional(),
    dates: z.string(),
    start: z.string(),
    end: z.string().optional(),
    location: z.string().optional(),
    status: status.optional(),
    topics: z.array(z.string()).default([]),
    homeSummary: z.string().optional(),
    /** V3.1: three levels. direct = performed independently; supervised = done under supervision or with the team. */
    direct: z.array(z.string()).default([]),
    supervised: z.array(z.string()).default([]),
    exposure: z.array(z.string()).default([]),
    methods: z.array(z.string()).default([]),
    outcome: z.string().optional(),
    notDisclosed: z.string().optional(),
    cvBullets: z.array(z.string()).default([]),
    // V3 research case study. Every field is optional and only rendered when present and verified.
    question: z.string().optional(),
    context: z.string().optional(),
    significance: z.string().optional(),
    approach: z.array(z.string()).default([]),
    contribution: z.string().optional(),
    limits: z.string().optional(),
    supervision: z.string().optional(),
    bridge: z.string().optional(),
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/publications' }),
  schema: z.object({
    type: z.enum(['article', 'preprint', 'abstract']),
    title: z.string(),
    journal: z.string(),
    journalAbbrev: z.string(),
    journalShort: z.string(),
    year: z.number(),
    volume: z.string(),
    issue: z.string(),
    articleNumber: z.string(),
    publishedOnline: z.string(),
    doi: z.string(),
    pmid: z.string(),
    pmcid: z.string(),
    license: z.string(),
    authors: z.array(z.object({ name: z.string(), short: z.string(), self: z.boolean().default(false) })),
    authorPosition: z.string(),
    summary: z.string(),
    contribution: z.string(),
    /** V3.1: what my part was and what was not mine, listed separately. */
    did: z.array(z.string()).default([]),
    didNot: z.array(z.string()).default([]),
    bibtexKey: z.string(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    /** V3: 'case' entries get an Engineering case study page; 'context' entries (BRIGA Studio) do not. */
    kind: z.enum(['case', 'context']).default('case'),
    order: z.number(),
    title: z.string(),
    /** V3.1: compact title for cards and navigation. */
    shortTitle: z.string().optional(),
    /** V3.1: typographic stand-in for a cover image, for systems whose screens are not public. */
    glyph: z.string().optional(),
    role: z.string(),
    dates: z.string(),
    status,
    oneLine: z.string(),
    stack: z.array(z.string()).default([]),
    externalUrl: z.url().optional(),
    externalLabel: z.string().optional(),
    cover: z.string().optional(),
    gallery: z.array(z.string()).default([]),
    caption: z.string().optional(),
    demonstrates: z.array(z.string()).default([]),
    seoDescription: z.string().max(160),
  }),
});

export const collections = { research, publications, projects };

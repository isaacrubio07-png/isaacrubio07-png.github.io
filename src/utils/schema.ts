// Structured data (schema.org). Rules from SEO_STRATEGY.md §5:
// the only affiliation is the university where the degree is in progress; sameAs lists LinkedIn only;
// no jobTitle, worksFor, alumniOf, birthDate or telephone.
import type { CollectionEntry } from 'astro:content';
import { contact, honors, interests, site } from '@/data/site';
import { absoluteUrl } from './site';

type Json = Record<string, unknown>;

export function personId(base: URL | undefined): string {
  return `${absoluteUrl('/', base)}#person`;
}

export function personSchema(base: URL | undefined): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(base),
    name: site.name,
    alternateName: [site.legalName, site.authorName],
    url: absoluteUrl('/', base),
    image: absoluteUrl('/og/default.jpg', base),
    description:
      'Medical student and biomedical researcher, training at the interface of experimental biology and machine learning.',
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'Universidad Autónoma de Baja California',
      alternateName: 'UABC',
    },
    homeLocation: {
      '@type': 'Place',
      name: site.location,
    },
    knowsLanguage: ['es', 'en'],
    award: honors.map((honor) => `${honor.title} (${honor.original}), ${honor.year}`),
    knowsAbout: [...interests.keywords],
    email: `mailto:${contact.universityEmail}`,
    sameAs: [contact.linkedin],
  };
}

export function websiteSchema(base: URL | undefined): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${absoluteUrl('/', base)}#website`,
    name: site.name,
    url: absoluteUrl('/', base),
    inLanguage: 'en',
    author: { '@id': personId(base) },
  };
}

export function profilePageSchema(base: URL | undefined, path: string): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: absoluteUrl(path, base),
    mainEntity: personSchema(base),
  };
}

export function articleSchema(publication: CollectionEntry<'publications'>, base: URL | undefined): Json {
  const data = publication.data;
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: data.title,
    name: data.title,
    author: data.authors.map((author) =>
      author.self
        ? { '@type': 'Person', '@id': personId(base), name: author.name }
        : { '@type': 'Person', name: author.name },
    ),
    datePublished: data.publishedOnline,
    isPartOf: {
      '@type': 'PublicationIssue',
      issueNumber: data.issue,
      isPartOf: {
        '@type': 'PublicationVolume',
        volumeNumber: data.volume,
        isPartOf: { '@type': 'Periodical', name: data.journal },
      },
    },
    pagination: data.articleNumber,
    identifier: [
      { '@type': 'PropertyValue', propertyID: 'DOI', value: data.doi },
      { '@type': 'PropertyValue', propertyID: 'PMID', value: data.pmid },
      { '@type': 'PropertyValue', propertyID: 'PMCID', value: data.pmcid },
    ],
    sameAs: [
      `https://doi.org/${data.doi}`,
      `https://pubmed.ncbi.nlm.nih.gov/${data.pmid}/`,
      `https://pmc.ncbi.nlm.nih.gov/articles/${data.pmcid}/`,
    ],
    url: `https://doi.org/${data.doi}`,
    isAccessibleForFree: true,
    license: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
    inLanguage: 'en',
  };
}

export function organizationSchema(project: CollectionEntry<'projects'>, base: URL | undefined): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: project.data.title,
    description: project.data.oneLine,
    url: project.data.externalUrl,
    foundingDate: '2026-06',
    founder: { '@id': personId(base), '@type': 'Person', name: site.name },
  };
}

export function creativeWorkSchema(project: CollectionEntry<'projects'>, base: URL | undefined): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.data.title,
    description: project.data.oneLine,
    url: absoluteUrl(`/engineering/${project.id}/`, base),
    creator: { '@id': personId(base), '@type': 'Person', name: site.name },
    dateCreated: '2026',
    inLanguage: 'en',
  };
}

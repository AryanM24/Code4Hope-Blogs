/*
 * @Description: Shared SEO / GEO helpers: organization identity, post images,
 * and schema.org JSON-LD builders used by every page.
 */
import type { CollectionEntry } from 'astro:content';
import slateConfig from '~@/slate.config';

export const SITE_URL = slateConfig.site.replace(/\/$/, '');
export const SITE_NAME = slateConfig.title;
export const DEFAULT_OG_IMAGE = '/og-image.png';
export const DEFAULT_AUTHOR = 'The Code4Hope Team';

export const ORGANIZATION = {
  name: 'Code4Hope',
  url: 'https://code4hope.net',
  logo: `${SITE_URL}/og-image.png`,
  description:
    'Code4Hope is a student-run nonprofit that hosts hackathons, workshops, and mentorship programs that help students use technology to make a real impact.',
  sameAs: ['https://code4hope.net', 'https://github.com/Code4Hope'],
};

export const absoluteUrl = (path: string) => new URL(path, SITE_URL + '/').href;

export const postUrl = (slug: string) => `${SITE_URL}/blog/${slug}`;

/** The first image in a post (frontmatter `image` wins), used for social cards and schema. */
export function getPostImage(post: CollectionEntry<'post'>): { src: string; alt: string } | null {
  if (post.data.image) return { src: post.data.image, alt: post.data.imageAlt ?? post.data.title };
  const match = post.body.match(/!\[([^\]]*)\]\(\s*([^\s)]+)/);
  if (!match) return null;
  return { src: match[2], alt: match[1] || post.data.title };
}

export function wordCount(markdown: string) {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .split(/\s+/)
    .filter(Boolean).length;
}

const orgNode = () => ({
  '@type': 'Organization',
  '@id': `${ORGANIZATION.url}/#organization`,
  name: ORGANIZATION.name,
  url: ORGANIZATION.url,
  logo: { '@type': 'ImageObject', url: ORGANIZATION.logo },
  description: ORGANIZATION.description,
  sameAs: ORGANIZATION.sameAs,
});

const websiteNode = () => ({
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  description: slateConfig.description,
  inLanguage: slateConfig.lang ?? 'en-US',
  publisher: { '@id': `${ORGANIZATION.url}/#organization` },
});

export function authorNode(name: string) {
  return name === DEFAULT_AUTHOR || name === ORGANIZATION.name
    ? { '@type': 'Organization', name: DEFAULT_AUTHOR, url: ORGANIZATION.url, memberOf: { '@id': `${ORGANIZATION.url}/#organization` } }
    : { '@type': 'Person', name, worksFor: { '@id': `${ORGANIZATION.url}/#organization` } };
}

export function siteGraph(extra: object[] = []) {
  return { '@context': 'https://schema.org', '@graph': [orgNode(), websiteNode(), ...extra] };
}

export function breadcrumbs(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

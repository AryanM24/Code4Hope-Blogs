/*
 * @Description: Plain-markdown renderings of posts for AI crawlers and answer engines.
 */
import type { CollectionEntry } from 'astro:content';
import { DEFAULT_AUTHOR, SITE_URL, absoluteUrl, postUrl } from './seo';

/** Make root-relative image and link URLs absolute so the markdown stands on its own. */
const absolutize = (md: string) => md.replace(/(\]\()\/(?!\/)/g, `$1${SITE_URL}/`);

const isoDate = (d?: Date) => (d ? d.toISOString().slice(0, 10) : '');

export function postToMarkdown(post: CollectionEntry<'post'>) {
  const { title, description, pubDate, tags = [], author = DEFAULT_AUTHOR } = post.data;
  return [
    `# ${title}`,
    '',
    description ? `> ${description}` : '',
    '',
    `- URL: ${postUrl(post.slug)}`,
    `- Author: ${author}`,
    `- Publisher: Code4Hope (https://code4hope.net)`,
    `- Published: ${isoDate(pubDate)}`,
    tags.length ? `- Topics: ${tags.join(', ')}` : '',
    '',
    absolutize(post.body.trim()),
    '',
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n');
}

export const markdownUrl = (slug: string) => absoluteUrl(`/blog/${slug}.md`);

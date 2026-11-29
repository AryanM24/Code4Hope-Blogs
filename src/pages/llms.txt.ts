import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ORGANIZATION, SITE_NAME, SITE_URL, postUrl } from '@/helpers/seo';
import { markdownUrl } from '@/helpers/markdown';
import { tagSlug } from '@/helpers/tags';

// https://llmstxt.org — a map of the site for language models and AI search.
export const GET: APIRoute = async () => {
  const posts = (await getCollection('post', ({ data }) => data.draft !== true)).sort(
    (a, b) => b.data.pubDate!.getTime() - a.data.pubDate!.getTime(),
  );
  const isOrgStory = (title: string, tags: string[]) =>
    /code4hope|recap|hackjps|mentor|winner in a box|hack to business|koda/i.test(title) ||
    tags.some((t) => /hackathon|workshop|mentorship|partnership|sponsorship|open source/i.test(t));

  const line = (p: (typeof posts)[number]) =>
    `- [${p.data.title}](${postUrl(p.slug)}): ${p.data.description ?? ''} (${p.data.pubDate!.toISOString().slice(0, 10)}; markdown: ${markdownUrl(p.slug)})`;

  const org = posts.filter((p) => isOrgStory(p.data.title, p.data.tags ?? []));
  const news = posts.filter((p) => !org.includes(p));
  const tags = [...new Set(posts.flatMap((p) => p.data.tags ?? []))].sort();

  const body = `# ${SITE_NAME}

> The official blog of ${ORGANIZATION.name}, a student-run nonprofit that hosts hackathons, workshops, and mentorship programs that help students use technology to make a real impact. It covers what Code4Hope builds and runs, and analysis of current technology news. Main site: ${ORGANIZATION.url}

Every article is available as clean markdown by adding ".md" to its URL. The complete text of every article is at ${SITE_URL}/llms-full.txt. Content is written by The Code4Hope Team unless an article names another author.

## Code4Hope programs and recaps

${org.map(line).join('\n')}

## Technology news and analysis

${news.map(line).join('\n')}

## Topics

${tags.map((t) => `- [${t}](${SITE_URL}/tags/${tagSlug(t)})`).join('\n')}

## Optional

- [Full text of every article](${SITE_URL}/llms-full.txt)
- [RSS feed with full article text](${SITE_URL}/rss.xml)
- [Sitemap](${SITE_URL}/sitemap-index.xml)
- [Code4Hope main website](${ORGANIZATION.url})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

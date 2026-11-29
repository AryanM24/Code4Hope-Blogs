import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ORGANIZATION, SITE_NAME } from '@/helpers/seo';
import { postToMarkdown } from '@/helpers/markdown';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('post', ({ data }) => data.draft !== true)).sort(
    (a, b) => b.data.pubDate!.getTime() - a.data.pubDate!.getTime(),
  );
  const body = `# ${SITE_NAME}: full text

> Every article published on the ${ORGANIZATION.name} blog, newest first. ${ORGANIZATION.description}

${posts.map(postToMarkdown).join('\n---\n\n')}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

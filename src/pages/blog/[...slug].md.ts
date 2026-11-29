import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { postToMarkdown } from '@/helpers/markdown';

export async function getStaticPaths() {
  const posts = await getCollection('post', ({ data }) => data.draft !== true);
  return posts.map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(postToMarkdown((props as { post: CollectionEntry<'post'> }).post), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

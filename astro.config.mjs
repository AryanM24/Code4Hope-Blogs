import { defineConfig } from 'astro/config';
import { readFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkGemoji from 'remark-gemoji';
import codeImport from 'remark-code-import';
import remarkBlockContainers from 'remark-block-containers';
import astroExpressiveCode from 'astro-expressive-code';

import { remarkModifiedTime } from './plugins/remark-modified-time';
import { remarkReadingTime } from './plugins/remark-reading-time';
import { rehypeImageAttrs } from './plugins/rehype-image-attrs';
import slateConfig from './slate.config';

// Last-modified date for every post URL, so the sitemap tells crawlers what changed.
function postLastModified() {
  const dir = './src/content/post';
  const dates = {};
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const slug = file.replace(/\.md$/, '');
    let date;
    try {
      date = execSync(`git log -1 --format=%cI -- "${dir}/${file}"`, { encoding: 'utf8' }).trim();
    } catch {
      // not a git checkout
    }
    if (!date) date = readFileSync(`${dir}/${file}`, 'utf8').match(/^pubDate:\s*(.+)$/m)?.[1]?.trim();
    if (date) dates[`/blog/${slug}`] = new Date(date).toISOString();
  }
  return dates;
}
const lastModified = postLastModified();
const newest = Object.values(lastModified).sort().at(-1);

const remarkPlugins = [remarkGemoji, codeImport, remarkBlockContainers];
if (slateConfig.lastModified) remarkPlugins.push(remarkModifiedTime);
if (slateConfig.readTime) remarkPlugins.push(remarkReadingTime);

// https://astro.build/config
export default defineConfig({
  site: slateConfig.site,
  integrations: [astroExpressiveCode(), mdx({ syntaxHighlight: false }), sitemap({
      ...slateConfig.sitemap,
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, '') || '/';
        // One URL per page: no trailing slash, matching canonical tags and internal links.
        if (path !== '/') item.url = item.url.replace(/\/$/, '');
        item.lastmod = lastModified[path] ?? (path === '/' || path.startsWith('/tags') ? newest : undefined);
        return item;
      },
    })],
  markdown: {
    syntaxHighlight: 'shiki',
    remarkPlugins,
    rehypePlugins: [rehypeImageAttrs],
  },
  // Fetch pages as soon as a link is hovered or touched, and
  // supporting browsers prerender them, so navigation feels instant.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  experimental: {
    clientPrerender: true,
  },
  build: {
    // Small stylesheets go inline to save a request; larger ones stay cacheable files.
    inlineStylesheets: 'auto',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

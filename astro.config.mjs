import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkGemoji from 'remark-gemoji';
import codeImport from 'remark-code-import';
import remarkBlockContainers from 'remark-block-containers';
import astroExpressiveCode from 'astro-expressive-code';
import rehypeFigure from 'rehype-figure';

import { remarkModifiedTime } from './plugins/remark-modified-time';
import { remarkReadingTime } from './plugins/remark-reading-time';
import { rehypeImageAttrs } from './plugins/rehype-image-attrs';
import slateConfig from './slate.config';

const remarkPlugins = [remarkGemoji, codeImport, remarkBlockContainers];
if (slateConfig.lastModified) remarkPlugins.push(remarkModifiedTime);
if (slateConfig.readTime) remarkPlugins.push(remarkReadingTime);

// https://astro.build/config
export default defineConfig({
  site: slateConfig.site,
  integrations: [astroExpressiveCode(), mdx({ syntaxHighlight: false }), sitemap(slateConfig.sitemap)],
  markdown: {
    syntaxHighlight: 'shiki',
    remarkPlugins,
    rehypePlugins: [rehypeFigure, rehypeImageAttrs],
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

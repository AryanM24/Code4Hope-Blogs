/*
 * @Description: RSS feed with the full text of every post, so feed readers and AI
 * search tools get complete articles, not just summaries.
 */
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';
import slateConfig from '~@/slate.config';
import { DEFAULT_AUTHOR, SITE_URL } from '@/helpers/seo';

const md = new MarkdownIt({ html: true, linkify: true });
const absolutize = (html) => html.replace(/(src|href)="\/(?!\/)/g, `$1="${SITE_URL}/`);

export async function GET(context) {
  const posts = (await getCollection('post', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate - a.data.pubDate,
  );

  return rss({
    stylesheet: '/pretty-feed-v3.xsl',
    title: slateConfig.title,
    description: slateConfig.description,
    site: context.site,
    trailingSlash: false,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    customData: `<language>${(slateConfig.lang ?? 'en-US').toLowerCase()}</language>`,
    items: posts.map((post) => ({
      link: `/blog/${post.slug}`,
      title: post.data.title,
      description: post.data.description ?? '',
      pubDate: post.data.pubDate,
      categories: post.data.tags ?? [],
      customData: `<dc:creator><![CDATA[${post.data.author ?? DEFAULT_AUTHOR}]]></dc:creator>`,
      content: absolutize(
        sanitizeHtml(md.render(post.body), {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption']),
          allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'title'] },
        }),
      ),
    })),
  });
}

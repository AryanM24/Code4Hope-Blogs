import type { APIRoute } from 'astro';

// Search engines and AI assistants are explicitly welcome to crawl, cite, and answer from this blog.
const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'GoogleOther',
  'Applebot',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'Meta-ExternalAgent',
  'Amazonbot',
  'CCBot',
  'cohere-ai',
  'YouBot',
  'MistralAI-User',
];

export const GET: APIRoute = ({ site }) => {
  const body = `User-agent: *
Allow: /

${AI_AGENTS.map((agent) => `User-agent: ${agent}\nAllow: /`).join('\n\n')}

Sitemap: ${new URL('sitemap-index.xml', site).href}

# AI-readable summary of this site: ${new URL('llms.txt', site).href}
# Full text of every article: ${new URL('llms-full.txt', site).href}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

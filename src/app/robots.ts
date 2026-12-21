import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/meta'

const PRIVATE = ['/api/', '/db-ts-ads-leads', '/db-ts-stock', '/promotion/thank-you']
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      // Explicitly welcome search and AI answer engines (ChatGPT, Claude, Perplexity, Gemini, Apple, Bing)
      { userAgent: AI_BOTS, allow: ['/', '/llms.txt'], disallow: PRIVATE },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  }
}

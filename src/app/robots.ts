import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/meta'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/db-ts-ads-leads', '/db-ts-stock', '/promotion/thank-you'] }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  }
}

import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/meta'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-21')
  return [
    { url: `${SITE.url}/`, lastModified, changeFrequency: 'weekly', priority: 1, images: [`${SITE.url}${SITE.ogImage}`] },
    { url: `${SITE.url}/interior`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE.url}/tur-3d-sky-house-bsd`, lastModified, changeFrequency: 'monthly', priority: 0.8, images: ['living', 'kitchen', 'master', 'dining'].map((n) => `${SITE.url}/gallery/skyhouse-oak-render/${n}.webp`) },
    { url: `${SITE.url}/promotion`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE.url}/kebijakan-privasi`, lastModified, changeFrequency: 'yearly', priority: 0.2 },
  ]
}

import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/meta'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.legalName,
    short_name: SITE.name,
    description: SITE.description,
    start_url: '/',
    display: 'browser',
    background_color: '#f4f1ed',
    theme_color: '#f4f1ed',
    icons: [{ src: '/icon.png', sizes: 'any', type: 'image/png' }],
  }
}

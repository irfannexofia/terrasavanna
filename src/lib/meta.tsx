import type { Metadata } from 'next'

export const SITE = {
  name: 'Terra Savanna',
  legalName: 'Terra Savanna House of Interior',
  domain: 'terrasavanna.com',
  url: 'https://terrasavanna.com',
  description:
    'Terra Savanna — studio desain interior, design & build, dan custom furniture di BSD. Melayani apartemen, rumah, kantor, dan ruang komersial di Jabodetabek, Medan, dan Makassar.',
  phone: '+6285121318760',
  whatsapp: 'https://wa.me/6285121318760',
  instagram: 'https://www.instagram.com/terrasavanna',
  address: 'Sky House BSD+ Unit Kios KS-GD',
  areas: ['Jabodetabek', 'BSD City', 'Medan', 'Makassar'],
  ogImage: '/og/terrasavanna.jpg',
}

export function pageMeta(title: string, path: string, description = SITE.description, image = SITE.ogImage): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      url: `${SITE.url}${path}`,
      type: 'website',
      siteName: SITE.name,
      locale: 'id_ID',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title: `${title} | ${SITE.name}`, description, images: [image] },
  }
}

/** Renders schema.org data; `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export const businessJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
      '@id': `${SITE.url}/#business`,
      name: SITE.name,
      alternateName: SITE.legalName,
      description: SITE.description,
      url: SITE.url,
      logo: `${SITE.url}/logo-ts.png`,
      image: `${SITE.url}${SITE.ogImage}`,
      telephone: SITE.phone,
      address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressLocality: 'BSD City', addressRegion: 'Banten', addressCountry: 'ID' },
      areaServed: SITE.areas.map((name) => ({ '@type': 'Place', name })),
      sameAs: [SITE.instagram],
      knowsAbout: ['Desain interior', 'Design and build', 'Custom furniture', 'Kitchen set', 'Interior apartemen', 'Interior rumah'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      inLanguage: 'id-ID',
      publisher: { '@id': `${SITE.url}/#business` },
    },
  ],
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: `${SITE.url}${item.path}` })),
  }
}

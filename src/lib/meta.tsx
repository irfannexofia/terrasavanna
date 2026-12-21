import type { Metadata } from 'next'

export const SITE = {
  name: 'Terra Savanna',
  legalName: 'Terra Savanna House of Interior',
  domain: 'terrasavanna.com',
  // Vercel serves the site on www (the bare domain 308-redirects there), so canonicals must use it
  url: 'https://www.terrasavanna.com',
  description:
    'Terra Savanna — studio desain interior, design & build, dan custom furniture di BSD. Melayani apartemen, rumah, kantor, dan ruang komersial di Jabodetabek, Medan, dan Makassar.',
  phone: '+6285121318760',
  whatsapp: 'https://wa.me/6285121318760',
  instagram: 'https://www.instagram.com/terrasavanna',
  address: 'Sky House BSD+ Unit Kios KS-GD',
  areas: ['Jabodetabek', 'BSD City', 'Medan', 'Makassar'],
  ogImage: '/og/terrasavanna.jpg',
}

/** Services as listed on the homepage; shared by the page, schema.org data and /llms.txt. */
export const SERVICES = ['Apartment Interior', 'Residential Interior (Rumah & Villa)', 'Office Interior', 'Commercial Interior', 'Retail & Showroom Interior', 'Cafe & Restaurant Interior', 'Hotel & Hospitality Interior', 'Clinic & Beauty Salon Interior', 'Kitchen & Dining Interior', 'Custom Furniture & Cabinetry']

/**
 * Answer-first FAQ for the homepage. Each answer opens with the direct fact so that
 * search and AI answer engines can quote it on its own. Only facts stated elsewhere on the site.
 */
export const HOME_FAQ = [
  { q: 'Apa itu Terra Savanna?', a: 'Terra Savanna (Terra Savanna House of Interior) adalah studio desain interior, design & build, dan custom furniture yang berbasis di BSD City, Tangerang Selatan. Terra Savanna merancang sekaligus mengerjakan interior apartemen, rumah, kantor, dan ruang komersial.' },
  { q: 'Layanan apa saja yang disediakan Terra Savanna?', a: `Terra Savanna menyediakan ${SERVICES.length} layanan interior: ${SERVICES.join(', ')}.` },
  { q: 'Di mana lokasi Terra Savanna?', a: 'Studio Terra Savanna berada di Sky House BSD+, Unit Kios KS-GD, BSD City, Banten.' },
  { q: 'Area mana saja yang dilayani Terra Savanna?', a: 'Terra Savanna melayani proyek di BSD City dan Jabodetabek, serta Medan dan Makassar. Kelayakan setiap proyek dikonfirmasi saat konsultasi.' },
  { q: 'Bagaimana proses kerja desain interior di Terra Savanna?', a: 'Prosesnya empat tahap: (1) percakapan untuk memahami kebutuhan dan kebiasaan penghuni, (2) eksplorasi arah desain dan pemanfaatan ruang, (3) development detail desain, material, dan rencana pengerjaan, lalu (4) build dan serah terima sampai ruang siap digunakan.' },
  { q: 'Apakah bisa melihat desain Terra Savanna dalam 3D?', a: 'Bisa. Desain apartemen Sky House BSD dapat dijelajahi sebagai model 3D interaktif di terrasavanna.com/tur-3d-sky-house-bsd — dari denah atas hingga tiap ruangan.' },
  { q: 'Bagaimana cara konsultasi dengan Terra Savanna?', a: `Konsultasi desain interior di Terra Savanna gratis. Hubungi lewat WhatsApp di +62 851-2131-8760 atau isi formulir di terrasavanna.com/promotion. Estimasi biaya dibahas setelah kebutuhan, kondisi ruang, dan scope pekerjaan jelas.` },
]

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
      '@type': ['LocalBusiness', 'HomeAndConstructionBusiness', 'ProfessionalService'],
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
      contactPoint: { '@type': 'ContactPoint', telephone: SITE.phone, contactType: 'customer service', availableLanguage: ['id', 'en'], url: SITE.whatsapp },
      knowsLanguage: ['id', 'en'],
      knowsAbout: ['Desain interior', 'Design and build', 'Custom furniture', 'Kitchen set', 'Interior apartemen', 'Interior rumah', 'Interior kantor', 'Interior komersial', 'Visualisasi 3D interior'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Layanan interior Terra Savanna',
        itemListElement: SERVICES.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, serviceType: 'Interior design & build' } })),
      },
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

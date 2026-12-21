import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { WhatsAppFab } from '@/components/WhatsAppFab'
import { CTA } from '@/components/CTA'
import { Marquee } from '@/components/Marquee'
import { HomeGallery } from '@/components/HomeGallery'
import { SkyhouseTour } from '@/components/SkyhouseTour'
import { Showreel } from '@/components/Showreel'
import { HeroCinematic } from '@/components/HeroCinematic'
import { IntroDoors } from '@/components/IntroDoors'
import { Faq } from '@/components/blocks'
import { JsonLd, SITE, SERVICES, HOME_FAQ, faqJsonLd } from '@/lib/meta'

export const metadata = { alternates: { canonical: '/' } }

const services = SERVICES

const homeJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Layanan interior Terra Savanna',
    itemListElement: services.map((name, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@type': 'Service', name, provider: { '@id': `${SITE.url}/#business` }, areaServed: SITE.areas } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Residential House di Louis BSD — hasil pengerjaan interior Terra Savanna',
    description: 'Cuplikan hasil akhir interior rumah di Louis BSD: kamar tidur, walk-in wardrobe, bunk bed custom, ruang makan, dan dapur.',
    thumbnailUrl: `${SITE.url}/video/louise-showreel-poster.webp`,
    contentUrl: `${SITE.url}/video/louise-showreel.mp4`,
    uploadDate: '2026-12-21',
    duration: 'PT14S',
  },
  faqJsonLd(HOME_FAQ),
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE.url}/#webpage`,
    url: SITE.url,
    name: 'Terra Savanna — Desain Interior & Build Apartemen dan Rumah di BSD',
    inLanguage: 'id-ID',
    isPartOf: { '@id': `${SITE.url}/#website` },
    about: { '@id': `${SITE.url}/#business` },
    dateModified: '2026-12-21',
  },
]

export default function HomePage() {
  return (
    <>
      <Header />
      <JsonLd data={homeJsonLd} />
      <main>
        <IntroDoors><HeroCinematic /></IntroDoors>

        <Marquee />

        <section className="shell section statement" id="about">
          <div className="statement__grid">
            <div data-reveal>
              <p className="eyebrow">A little about us</p>
              <h2>Lebih dari sekadar <em>ruang.</em></h2>
            </div>
            <div className="statement__body" data-stagger>
              <p>Terra Savanna hadir untuk membuat setiap ruang terasa lebih dekat dengan penghuninya — melalui desain yang thoughtful, material yang jujur, dan pengerjaan yang rapi.</p>
              <p>Kami mengerjakan interior hunian, hospitality, komersial, hingga furniture custom dengan pendekatan warm minimalist, clean lines, dan fungsi yang tahan lama.</p>
            </div>
          </div>
        </section>

        <section className="section tour-section" id="tur-3d">
          <div className="shell">
            <div className="section-head" data-reveal>
              <div>
                <p className="eyebrow">Interactive 3D</p>
                <h2>Masuk ke dalam<br /><em>desain kami.</em></h2>
              </div>
              <Link className="link-underline" href="/tur-3d-sky-house-bsd">Buka tur lengkap <ArrowUpRight size={15} /></Link>
            </div>
            <div data-reveal="clip"><SkyhouseTour compact /></div>
          </div>
        </section>

        <section className="shell section" id="services">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">What we do</p>
              <h2>Ruang yang dirancang<br /><em>untuk hidupmu.</em></h2>
            </div>
            <span className="section-head__meta">01 — 10</span>
          </div>

          <div className="service-grid service-grid--interior" data-stagger>{services.map((service, index) => <div className={index === 0 ? 'service-card service-card--dark' : 'service-card'} key={service}><span className="service-card__num">{String(index + 1).padStart(2, '0')}</span><div><p className="service-card__kicker">Interior Service</p><h3>{service}</h3><p>Konsep, detail, dan pengerjaan yang disesuaikan dengan kebutuhan ruangmu.</p></div><span className="service-card__arrow"><ArrowUpRight size={19} /></span></div>)}</div>
        </section>

        <section className="shell section showreel-section" id="hasil">
          <div data-reveal="clip"><Showreel src="/video/louise-showreel.mp4" poster="/video/louise-showreel-poster.webp" label="Video hasil pengerjaan interior rumah di Louis BSD" /></div>
          <div className="showreel-section__body" data-stagger>
            <p className="eyebrow">From drawing to keys</p>
            <h2>Dari gambar,<br /><em>menjadi rumah.</em></h2>
            <p>Residential House di Louis BSD — walk-in wardrobe, bunk bed custom dengan lengkung, kitchen set klasik, dan pencahayaan tersembunyi di setiap ruang. Semua dirancang dan dikerjakan oleh tim Terra Savanna.</p>
            <Link className="btn btn--dark" href="#projects">Lihat foto proyek <ArrowUpRight size={16} /></Link>
          </div>
        </section>

        <section className="shell section coverage-section" id="coverage"><div className="section-head" data-reveal><div><p className="eyebrow">Coverage Area</p><h2>Kami hadir di<br /><em>kota-kota pilihan.</em></h2></div><p className="coverage-intro">Kami melayani proyek interior dengan pendekatan yang personal, terukur, dan disesuaikan dengan karakter setiap kota serta ruang yang kamu miliki.</p></div><div className="coverage-list" data-stagger><div className="coverage-card"><span className="coverage-card__num">01</span><strong>JABODETABEK</strong><p>Studio utama dan area layanan paling dekat dengan tim Terra Savanna.</p></div><div className="coverage-card"><span className="coverage-card__num">02</span><strong>MEDAN</strong><p>Kolaborasi interior untuk hunian, bisnis, dan ruang hospitality.</p></div><div className="coverage-card"><span className="coverage-card__num">03</span><strong>MAKASSAR</strong><p>Desain yang hangat dan fungsional untuk ruang yang terasa pulang.</p></div></div></section>

        <section className="shell section" id="projects">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Selected stories</p>
              <h2>Ruang yang<br /><em>kami tinggali.</em></h2>
            </div>
            <span className="section-head__meta">Portfolio interior</span>
          </div>

          <div data-reveal="clip"><HomeGallery /></div>
        </section>

        <section className="shell section" id="faq">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Questions</p>
              <h2>Yang sering<br /><em>ditanyakan.</em></h2>
            </div>
          </div>
          <div data-reveal><Faq items={HOME_FAQ} /></div>
        </section>

        <CTA />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}

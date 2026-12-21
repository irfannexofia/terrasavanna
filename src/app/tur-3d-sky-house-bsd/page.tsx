import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { WhatsAppFab } from '@/components/WhatsAppFab'
import { CTA } from '@/components/CTA'
import { Faq } from '@/components/blocks'
import { SkyhouseTour } from '@/components/SkyhouseTour'
import { JsonLd, SITE, breadcrumbJsonLd, faqJsonLd, pageMeta } from '@/lib/meta'

const PATH = '/tur-3d-sky-house-bsd'

export const metadata = pageMeta(
  'Tur 3D Desain Interior Apartemen Sky House BSD',
  PATH,
  'Jelajahi desain interior apartemen Sky House BSD dalam 3D interaktif: ruang keluarga, media wall Calacatta, dapur, slim island, kamar utama, dan wardrobe kaca. Konsep warm oak oleh Terra Savanna.',
  '/og/sky-house-3d.jpg',
)

const renders = [
  { file: 'living', title: 'Ruang keluarga & media wall' },
  { file: 'kitchen', title: 'Dapur graphite & kayu' },
  { file: 'master', title: 'Kamar utama & wardrobe kaca' },
  { file: 'dining', title: 'Ruang makan' },
  { file: 'island', title: 'Slim island' },
  { file: 'foyer', title: 'Foyer' },
  { file: 'media', title: 'Detail media wall' },
  { file: 'single', title: 'Kamar kedua' },
  { file: 'pantry', title: 'Pantry' },
  { file: 'shoes', title: 'Rak sepatu built-in' },
  { file: 'joinery', title: 'Detail joinery' },
  { file: 'corner', title: 'Sudut dapur' },
]

const faq = [
  { q: 'Apakah model 3D ini sama dengan hasil akhir?', a: 'Model 3D dan render adalah gambar desain. Detail material, ukuran, dan finishing akhir dikonfirmasi bersama klien sebelum produksi.' },
  { q: 'Apakah saya bisa mendapatkan desain 3D seperti ini untuk unit saya?', a: 'Bisa. Ceritakan tipe unit, luas, dan kebutuhanmu melalui WhatsApp; tim Terra Savanna akan menjelaskan tahap desain dan visualisasi yang tersedia untuk proyekmu.' },
  { q: 'Apakah Terra Savanna mengerjakan apartemen lain di Sky House BSD?', a: 'Ya. Portofolio kami mencakup beberapa unit Sky House BSD, termasuk tower Kensington dan Duxton.' },
]

export default function Tour3DPage() {
  return <>
    <Header active={PATH} />
    <JsonLd data={[
      breadcrumbJsonLd([{ name: 'Beranda', path: '/' }, { name: 'Tur 3D Sky House BSD', path: PATH }]),
      faqJsonLd(faq),
      {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: 'Desain interior apartemen Sky House BSD — konsep warm oak',
        creator: { '@id': `${SITE.url}/#business` },
        image: renders.map((r) => `${SITE.url}/gallery/skyhouse-oak-render/${r.file}.webp`),
        associatedMedia: { '@type': '3DModel', contentUrl: `${SITE.url}/3d/skyhouse.glb`, encodingFormat: 'model/gltf-binary' },
        inLanguage: 'id-ID',
      },
    ]} />
    <main>
      <section className="shell page-hero">
        <div>
          <nav className="breadcrumb hero-in" aria-label="Breadcrumb"><Link href="/">Beranda</Link><span>/</span><span aria-current="page">Tur 3D Sky House BSD</span></nav>
          <h1 className="page-hero__title"><span className="line"><span style={{ '--d': 1 } as React.CSSProperties}>Tur 3D apartemen</span></span><span className="line"><em style={{ '--d': 2 } as React.CSSProperties}>Sky House BSD.</em></span></h1>
          <p className="page-hero__lead hero-in" style={{ '--d': 3 } as React.CSSProperties}>Jalan-jalan di dalam desain interior kami sebelum satu panel pun dipotong. Pilih ruangan, geser untuk melihat sekeliling, dan rasakan alur ruangnya.</p>
        </div>
        <div className="page-hero__aside hero-in" style={{ '--d': 4 } as React.CSSProperties}>
          <dl className="fact-list"><div><dt>Lokasi</dt><dd>Sky House BSD</dd></div><div><dt>Konsep</dt><dd>Warm oak · walnut · Calacatta</dd></div><div><dt>Ruang</dt><dd>2 kamar · dapur · ruang keluarga</dd></div></dl>
        </div>
      </section>

      <section className="section tour-section">
        <div className="shell" data-reveal="clip"><SkyhouseTour /></div>
      </section>

      <section className="shell section">
        <div className="statement__grid">
          <div data-reveal><p className="eyebrow">The concept</p><h2 className="h2">Hangat, rapi,<br /><em>dan tidak sesak.</em></h2></div>
          <div className="statement__body prose" data-stagger>
            <p>Unit apartemen ini dirancang dengan palet oak, walnut, dan Calacatta yang hangat. Media wall dengan rak walnut dan lampu tersembunyi menjadi titik fokus ruang keluarga, sementara C-sofa membuat area duduk terasa lapang.</p>
            <p>Dapur memakai kabinet graphite dengan backsplash kayu dan concealed hood, dipisahkan dari ruang makan oleh slim island. Di kamar utama, wardrobe kaca dengan lampu di setiap rak membuat lemari terasa seperti bagian dari desain, bukan sekadar penyimpanan.</p>
          </div>
        </div>
      </section>

      <section className="shell section">
        <div className="section-head" data-reveal><div><p className="eyebrow">Rendered views</p><h2>Setiap sudut,<br /><em>dirancang.</em></h2></div><span className="section-head__meta">{renders.length} render</span></div>
        <div className="render-grid" data-stagger>
          {renders.map((r, index) => <figure key={r.file} className={index === 0 ? 'render-card render-card--wide' : 'render-card'}>
            <div className="render-card__media"><Image src={`/gallery/skyhouse-oak-render/${r.file}.webp`} alt={`Render ${r.title.toLowerCase()} apartemen Sky House BSD — Terra Savanna`} fill sizes={index === 0 ? '(min-width: 900px) 66vw, 100vw' : '(min-width: 900px) 33vw, 100vw'} quality={85} /></div>
            <figcaption>{String(index + 1).padStart(2, '0')} · {r.title}</figcaption>
          </figure>)}
        </div>
      </section>

      <section className="shell section">
        <div className="section-head" data-reveal><div><p className="eyebrow">Questions</p><h2>Tentang<br /><em>desain 3D.</em></h2></div><Link className="link-underline" href="/interior">Layanan interior <ArrowUpRight size={15} /></Link></div>
        <div data-reveal><Faq items={faq} /></div>
      </section>

      <CTA title={<>Ingin unitmu<br /><em>dirancang seperti ini?</em></>} body="Kirim tipe unit dan kebutuhanmu. Kami mulai dari denah, lalu kita jalan-jalan di dalam desainnya bersama." />
    </main>
    <Footer />
      <WhatsAppFab />
  </>
}

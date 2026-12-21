import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google'
import { Motion } from '@/components/Motion'
import { JsonLd, SITE, businessJsonLd } from '@/lib/meta'
import './globals.css'

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif-face', display: 'swap' })
const sans = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], variable: '--font-sans-face', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'Terra Savanna — Desain Interior & Build Apartemen dan Rumah di BSD',
    template: '%s | Terra Savanna',
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    'desain interior BSD',
    'jasa interior apartemen',
    'interior apartemen Sky House BSD',
    'design and build interior',
    'kontraktor interior Jabodetabek',
    'custom furniture',
    'kitchen set custom',
    'interior rumah minimalis',
    'interior Medan',
    'interior Makassar',
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  category: 'Interior design',
  formatDetection: { telephone: false },
  verification: { google: 'OVkVT-elCfDBrylfVNMHJUqc1F1hidP4zw5v3P7BqAA' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: SITE.name,
    url: SITE.url,
    title: 'Terra Savanna — Desain Interior & Build di BSD',
    description: 'Studio desain interior, design & build, dan custom furniture di BSD. Lihat portofolio, jelajahi desain apartemen dalam 3D, dan konsultasi gratis via WhatsApp.',
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Interior hunian hangat karya Terra Savanna' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terra Savanna — Desain Interior & Build di BSD',
    description: 'Studio desain interior, design & build, dan custom furniture di BSD. Konsultasi gratis via WhatsApp.',
    images: [SITE.ogImage],
  },
}

export const viewport: Viewport = { themeColor: '#f4f1ed' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Enables scroll-reveal styles only when JS runs, so content never stays hidden without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js-motion')" }} />
        <JsonLd data={businessJsonLd} />
      </head>
      <body>
        {children}
        <Motion />
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,
'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1606467243864128');fbq('track','PageView');`}
        </Script>
        <noscript><img height="1" width="1" style={{ display: 'none' }} src="https://www.facebook.com/tr?id=1606467243864128&ev=PageView&noscript=1" alt="" /></noscript>
      </body>
    </html>
  )
}

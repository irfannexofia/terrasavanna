'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'

const SLIDES = [
  { src: '/gallery/sky-house-bsd-tower-duxton/1792609157067-286c39f6-a090-430a-8ee0-f20ebc618275-SKYHOUSE-BSD-DUXTON-75-SQM---ND-1_1.webp', title: 'Sky House BSD · Duxton', type: 'Apartemen 75 m²', alt: 'Koridor apartemen Sky House BSD Duxton dengan lemari kaca dan lampu tersembunyi' },
  { src: '/gallery/skyhouse-oak-render/living.webp', title: 'Sky House BSD · Warm Oak', type: 'Desain 3D apartemen', alt: 'Render ruang keluarga apartemen Sky House BSD bergaya warm oak' },
  { src: '/gallery/rumah-di-louis-bsd/1792608577757-2ddae0c5-734b-49c9-975d-0658895891e0-LOUISE-ND-1---CLASSIC-LUXURY_24.webp', title: 'Residential House · Louis BSD', type: 'Rumah classic luxury', alt: 'Kamar tidur rumah Louis BSD dengan window seat dan plafon drop ceiling' },
  { src: '/gallery/sky-house-bsd-tower-kensington-classic-hpl/1792609206069-eefd3221-fdb0-4bf7-a11d-d060d5bc5843-SKYHOUSE-BSD-51-SQM---ND-1--HPL-CLASSIC-_5.webp', title: 'Sky House BSD · Kensington', type: 'Apartemen 51 m² · Classic HPL', alt: 'Ruang keluarga dan ruang makan apartemen Sky House BSD Kensington bergaya classic' },
  { src: '/gallery/skyhouse-oak-render/master.webp', title: 'Sky House BSD · Master Suite', type: 'Desain 3D kamar utama', alt: 'Render kamar utama dengan wardrobe kaca dan panel walnut' },
]
const DURATION = 6500
const ring = 'TERRA SAVANNA · INTERIOR DESIGN & BUILD · TUR 3D · '

export function HeroCinematic() {
  const [index, setIndex] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  const [playing, setPlaying] = useState(true)
  // only download a slide once it is (about to be) shown, instead of all five up front
  const [loaded, setLoaded] = useState(() => new Set([0, 1]))
  const root = useRef<HTMLElement>(null)

  const go = (next: number) => {
    if (next === index) return
    setPrev(index)
    setIndex(next)
    setLoaded((set) => (set.has(next) && set.has((next + 1) % SLIDES.length) ? set : new Set([...set, next, (next + 1) % SLIDES.length])))
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPlaying(false); return }
    // Behind the intro wall: wait until it opens before the slideshow starts.
    let hidden = !!root.current?.closest('.intro:not(.is-revealed)')
    if (hidden) setPlaying(false)
    const onReveal = () => { hidden = false; setPlaying(!document.hidden) }
    const onVis = () => { if (!hidden) setPlaying(!document.hidden) }
    window.addEventListener('intro:revealed', onReveal)
    document.addEventListener('visibilitychange', onVis)
    return () => { window.removeEventListener('intro:revealed', onReveal); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => go((index + 1) % SLIDES.length), DURATION)
    return () => window.clearTimeout(timer)
  }, [index, playing])

  // Subtle pointer parallax on the image stack and the title.
  useEffect(() => {
    const el = root.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return
    let frame = 0
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => { el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3)) })
    }
    el.addEventListener('pointermove', onMove)
    return () => { el.removeEventListener('pointermove', onMove); cancelAnimationFrame(frame) }
  }, [])

  const slide = SLIDES[index]

  return (
    <section className={prev === null ? 'cine cine--first' : 'cine'} ref={root} aria-roledescription="carousel" aria-label="Proyek pilihan Terra Savanna">
      <div className="cine__stage">
        {SLIDES.map((s, i) => (
          <div key={s.src} className={`cine__slide${i === index ? ' is-active' : ''}${i === prev ? ' is-prev' : ''}`} aria-hidden={i !== index}>
            {loaded.has(i) && <Image src={s.src} alt={s.alt} fill priority={i === 0} loading={i === 0 ? undefined : 'eager'} sizes="100vw" quality={85} />}
          </div>
        ))}
        <div className="cine__shade" />
        <div className="cine__grain" aria-hidden="true" />
      </div>

      <div className="cine__content">
        <p className="cine__eyebrow hero-in" style={{ '--d': 0 } as React.CSSProperties}><span className="cine__dot" /> Interior Design · Build · Furniture — BSD & Jabodetabek</p>
        <h1 className="cine__title">
          <span className="line"><span style={{ '--d': 1 } as React.CSSProperties}>Ruang yang</span></span>
          <span className="line"><em style={{ '--d': 2 } as React.CSSProperties}>terasa pulang.</em></span>
          <span className="sr-only"> — Desain interior & build di BSD dan Jabodetabek</span>
        </h1>
        <div className="cine__bottom">
          <p className="cine__intro hero-in" style={{ '--d': 3 } as React.CSSProperties}>Kami merancang dan membangun ruang yang selaras dengan cara hidupmu — dengan perhatian pada detail, fungsi, dan rasa nyaman.</p>
          <div className="cine__actions hero-in" style={{ '--d': 4 } as React.CSSProperties}>
            <Link className="btn btn--light" href="/#contact">Mulai konsultasi <ArrowUpRight size={16} /></Link>
            <Link className="btn btn--glass" href="/tur-3d-sky-house-bsd">Tur 3D apartemen</Link>
          </div>
        </div>
      </div>

      <div className="cine__card hero-in" style={{ '--d': 5 } as React.CSSProperties}>
        <div className="cine__card-head">
          <span>{String(index + 1).padStart(2, '0')} <i>/ {String(SLIDES.length).padStart(2, '0')}</i></span>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Jeda slideshow' : 'Putar slideshow'}>{playing ? 'Pause' : 'Play'}</button>
        </div>
        <p key={slide.title} className="cine__card-title"><strong>{slide.title}</strong><span>{slide.type}</span></p>
        <div className="cine__bars">
          {SLIDES.map((s, i) => (
            <button key={s.src} type="button" onClick={() => go(i)} aria-label={`Tampilkan ${s.title}`} aria-current={i === index}>
              <i key={`${i}-${index}-${playing}`} className={i < index ? 'full' : i === index ? (playing ? 'run' : 'full') : ''} style={{ animationDuration: `${DURATION}ms` }} />
            </button>
          ))}
        </div>
      </div>

      <Link href="#tur-3d" className="cine__badge hero-in" style={{ '--d': 6 } as React.CSSProperties} aria-label="Lihat tur 3D">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs><path id="cine-ring" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
          <text><textPath href="#cine-ring">{ring}</textPath></text>
        </svg>
        <span>3D</span>
      </Link>

      <a href="#about" className="cine__scroll" aria-label="Scroll ke bawah"><span>Scroll</span><ArrowDown size={14} /></a>
    </section>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

/** Muted vertical showreel that only downloads and plays while it is on screen. */
export function Showreel({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  const userPaused = useRef(false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { userPaused.current = true; setPaused(true); return }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused.current) el.play().catch(() => setPaused(true))
      else el.pause()
    }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    const el = video.current
    if (!el) return
    if (el.paused) { userPaused.current = false; el.play(); setPaused(false) } else { userPaused.current = true; el.pause(); setPaused(true) }
  }

  return (
    <div className="showreel">
      <video ref={video} src={src} poster={poster} muted loop playsInline preload="none" aria-label={label} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
      <button type="button" className="showreel__toggle" onClick={toggle} aria-label={paused ? 'Putar video' : 'Jeda video'}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
    </div>
  )
}

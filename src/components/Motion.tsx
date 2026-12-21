'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/**
 * Scroll-driven motion for the whole site:
 * - [data-reveal] elements fade/slide in once they enter the viewport
 * - [data-stagger] staggers its direct children
 * - [data-parallax] gets a --py custom property (-1..1) for CSS parallax
 * - the header gets .is-scrolled once the page moves
 */
export function Motion() {
  const pathname = usePathname()

  // Inertial smooth scrolling for mouse wheels and trackpads (touch keeps native scrolling).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      wheelMultiplier: 0.9,
      anchors: { offset: -80 },
      stopInertiaOnNavigate: true,
      // let the 3D tour keep the wheel for zooming
      prevent: (node) => !!node.closest?.('.tour__stage'),
    })
    return () => lenis.destroy()
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
      Array.from(group.children).forEach((child, index) => (child as HTMLElement).style.setProperty('--i', String(index)))
    })

    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in), [data-stagger]:not(.is-in)'))
    let io: IntersectionObserver | undefined
    if (reduce || !('IntersectionObserver' in window)) targets.forEach((el) => el.classList.add('is-in'))
    else {
      io = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        io?.unobserve(entry.target)
      }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
      targets.forEach((el) => io!.observe(el))
    }

    const header = document.querySelector('.site-header')
    const parallax = reduce ? [] : Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
    let frame = 0
    const update = () => {
      frame = 0
      header?.classList.toggle('is-scrolled', window.scrollY > 12)
      const vh = window.innerHeight
      for (const el of parallax) {
        const rect = el.getBoundingClientRect()
        if (rect.bottom < -100 || rect.top > vh + 100) continue
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh
        el.style.setProperty('--py', Math.max(-1, Math.min(1, progress)).toFixed(4))
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      io?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  return null
}

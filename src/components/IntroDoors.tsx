'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import type * as T from 'three'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

/**
 * Procedural walnut boards: each 128px column is one board with its own tone and
 * cathedral (arched) grain, plus fine straight pores — sampled per slat.
 */
function paintWood(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const r = Math.random
  const BOARD = w / 8
  const boards = Array.from({ length: Math.ceil(w / BOARD) }, () => ({
    tone: 0.85 + r() * 0.3,
    cx: BOARD * (0.2 + r() * 0.6),
    spread: (260 + r() * 520) * (BOARD / 128) ** 2,
    freq: 4 + r() * 5,
    phase: r() * 10,
    wf: 0.002 + r() * 0.004,
    wp: r() * 6.28,
  }))
  const pore = Array.from({ length: w }, () => r())
  const dark = [44, 26, 16]
  const light = [132, 86, 54]
  for (let x = 0; x < w; x++) {
    const b = boards[Math.floor(x / BOARD)]
    const lx = x % BOARD
    const p = pore[x] * 0.6 + pore[(x + 1) % w] * 0.4
    for (let y = 0; y < h; y++) {
      const drift = (Math.sin(y * b.wf * (1536 / h) + b.wp) * 18 + Math.sin(y * b.wf * 3.1 * (1536 / h) + b.wp) * 6) * (BOARD / 128)
      const d = lx - b.cx - drift
      // contours of (d^2 + y) are nested arches: the cathedral figure of flat-sawn wood
      const ring = (d * d) / b.spread + (y / h) * b.freq * 2.2 + b.phase
      const late = Math.pow(0.5 + 0.5 * Math.sin(ring * Math.PI * 2), 3)
      const poreLine = (p - 0.5) * 0.09 * (0.6 + 0.4 * Math.sin(y * 0.01 + x))
      let t = 0.55 - late * 0.32 + poreLine + (r() - 0.5) * 0.03
      t = clamp(t * b.tone)
      const i = (y * w + x) * 4
      for (let c = 0; c < 3; c++) img.data[i + c] = dark[c] + (light[c] - dark[c]) * t
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas
}

/**
 * Scroll-driven intro: a CGI fluted walnut wall covers the hero, then splits
 * from the centre and slides out left and right as the visitor scrolls.
 */
export function IntroDoors({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'3d' | 'static'>('3d')

  useEffect(() => {
    const root = wrap.current
    const host = stage.current
    if (!root || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMode('static'); return }
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import('three')
      const { RoundedBoxGeometry } = await import('three/examples/jsm/geometries/RoundedBoxGeometry.js')
      const { mergeGeometries } = await import('three/examples/jsm/utils/BufferGeometryUtils.js')
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
      if (disposed) return

      let dpr = Math.min(window.devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.25 : 1.5)
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try { renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.4, alpha: true, powerPreference: 'high-performance' }) } catch { setMode('static'); return }
      renderer.setPixelRatio(dpr)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.1
      renderer.setClearColor(0x000000, 0)
      renderer.domElement.className = 'intro__canvas'
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environmentIntensity = 0.35
      scene.add(new THREE.HemisphereLight('#ffe9d2', '#2a1a10', 0.5))
      const key = new THREE.DirectionalLight('#ffd9a8', 3.2)
      key.position.set(-6, 3, 2.2)
      scene.add(key)
      const rim = new THREE.DirectionalLight('#ffb26b', 1.4)
      rim.position.set(5, -2, 3)
      scene.add(rim)

      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
      const CAM_Z = 6

      // Materials
      const woodCanvas = paintWood(512, 1024)
      const wood = new THREE.CanvasTexture(woodCanvas)
      wood.colorSpace = THREE.SRGBColorSpace
      wood.wrapS = wood.wrapT = THREE.RepeatWrapping
      wood.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      const bump = new THREE.CanvasTexture(woodCanvas)
      bump.wrapS = bump.wrapT = THREE.RepeatWrapping
      const slatMat = new THREE.MeshStandardMaterial({ map: wood, bumpMap: bump, bumpScale: 0.12, roughness: 0.5, metalness: 0 })
      // every slat samples its own strip of the board texture via a per-instance UV offset
      slatMat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec2 uvOffset;')
          .replace('#include <uv_vertex>', 'vec2 slatUv = uv * vec2(0.05, 0.9) + uvOffset;\n' +
            THREE.ShaderChunk.uv_vertex.replace(/\bMAP_UV\b/g, 'slatUv').replace(/\bBUMPMAP_UV\b/g, 'slatUv'))
      }
      const backMat = new THREE.MeshStandardMaterial({ color: '#0b0806', roughness: 1 })
      const bronze = new THREE.MeshStandardMaterial({ color: '#c79a62', metalness: 1, roughness: 0.28 })
      const glowMat = new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true })

      // One door = a dark backing wall, fluted walnut slats (animated one by one) and a bronze edge.
      const H = 6
      const PITCH = 0.1
      const DOOR_W = 6.2
      type Slat = { x: number; delay: number; dir: number; spin: number }
      const count = Math.ceil(DOOR_W / PITCH)
      const slatGeo = new RoundedBoxGeometry(PITCH * 0.7, H, 0.07, 2, 0.006)
      const doors: { inst: InstanceType<typeof THREE.InstancedMesh>; slats: Slat[] }[] = []
      const edges: InstanceType<typeof THREE.Mesh>[] = []
      const buildDoor = (side: -1 | 1) => {
        const group = new THREE.Group()
        const geo = slatGeo.clone()
        const offs = new Float32Array(count * 2)
        const slats: Slat[] = []
        for (let i = 0; i < count; i++) {
          // stay inside one board (1/8 of the texture): strip width 0.05
          offs[i * 2] = Math.floor(Math.random() * 8) / 8 + 0.004 + Math.random() * 0.068
          offs[i * 2 + 1] = Math.random()
          // assemble from the centre outwards, with a little jitter
          slats.push({ x: side * (PITCH / 2 + i * PITCH + 0.02), delay: Math.min(1, i / 44) * 0.62 + Math.random() * 0.08, dir: i % 2 ? 1 : -1, spin: (Math.random() - 0.5) * 0.5 })
        }
        geo.setAttribute('uvOffset', new THREE.InstancedBufferAttribute(offs, 2))
        const inst = new THREE.InstancedMesh(geo, slatMat, count)
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
        inst.frustumCulled = false
        doors.push({ inst, slats })
        const back = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W + 0.2, H), backMat)
        back.position.set(side * (DOOR_W / 2 + 0.05), 0, -0.05)
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.035, H, 0.1), bronze)
        edge.position.set(side * 0.0175, 0, 0.01)
        edges.push(edge)
        group.add(inst, back, edge)
        scene.add(group)
        return group
      }
      const left = buildDoor(-1)
      const right = buildDoor(1)
      const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.05, H), glowMat)
      seam.position.z = -0.03
      scene.add(seam)

      let halfW = 2
      let last = -1
      const resize = () => {
        const w = host.clientWidth
        const h = host.clientHeight
        renderer.setSize(w, h, false)
        last = -1
        camera.aspect = w / h
        // keep the wall filling the frame on portrait screens
        camera.fov = camera.aspect < 1 ? 50 : 35
        camera.updateProjectionMatrix()
        halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z * camera.aspect
      }
      const ro = new ResizeObserver(resize)
      ro.observe(host)
      resize()

      let build = 0
      let open = 0
      let mx = 0
      let my = 0
      let visible = true
      let revealed = false
      let first = true
      const readScroll = () => {
        const rect = root.getBoundingClientRect()
        const total = Math.max(1, root.offsetHeight - window.innerHeight)
        const p = clamp(-rect.top / total)
        build = smooth(0.02, 0.46, p)
        open = smooth(0.52, 0.9, p)
        if (plate.current) {
          const f = 1 - smooth(0.02, 0.2, p)
          plate.current.style.opacity = String(f)
          plate.current.style.transform = `translateY(${(1 - f) * -30}px) scale(${1 - (1 - f) * 0.04})`
        }
        if (!revealed && open > 0.4) { revealed = true; root.classList.add('is-revealed'); window.dispatchEvent(new Event('intro:revealed')) }
        host.style.visibility = open >= 0.999 ? 'hidden' : 'visible'
      }
      const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5 }
      const vis = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
      vis.observe(host)
      window.addEventListener('scroll', readScroll, { passive: true })
      window.addEventListener('pointermove', onMove, { passive: true })
      readScroll()

      const dummy = new THREE.Object3D()
      let cx = 0
      let cy = 0
      let lastOpen = -1
      let lastFrame = 0
      let slow = 16
      let frames = 0
      renderer.setAnimationLoop(() => {
        if (!visible || open >= 0.999) return
        cx += (mx * 0.35 - cx) * 0.08
        cy += (-my * 0.2 - cy) * 0.08
        const settled = Math.abs(mx * 0.35 - cx) < 0.0005 && Math.abs(-my * 0.2 - cy) < 0.0005
        // render on demand: nothing moves unless the visitor scrolls or moves the pointer
        if (!first && settled && build === last && open === lastOpen) return
        const buildChanged = build !== last
        last = build
        lastOpen = open
        const travel = halfW * 1.25 + 0.4
        // phase 1: slats slide in vertically and lock into the wall
        if (buildChanged) {
          for (const { inst, slats } of doors) {
            slats.forEach((s, i) => {
              const a = smooth(s.delay, s.delay + 0.3, build)
              const k = 1 - a
              dummy.position.set(s.x, s.dir * H * 1.15 * k, 0.9 * k * k)
              dummy.rotation.set(0, s.dir * 0.9 * k, s.spin * k)
              dummy.scale.setScalar(a > 0.001 ? 1 : 0)
              dummy.updateMatrix()
              inst.setMatrixAt(i, dummy.matrix)
            })
            inst.instanceMatrix.needsUpdate = true
          }
        }
        const edgeIn = smooth(0.85, 1, build)
        for (const e of edges) { e.scale.y = Math.max(0.001, edgeIn); e.visible = edgeIn > 0.001 }
        // phase 2: the wall splits from the centre
        left.position.x = -travel * open
        right.position.x = travel * open
        left.rotation.y = -0.55 * open
        right.rotation.y = 0.55 * open
        left.position.z = right.position.z = -0.6 * open
        glowMat.opacity = edgeIn * (1 - smooth(0, 0.25, open)) * 0.8
        camera.position.set(cx, cy, CAM_Z + 0.5 * (1 - build) - 1.1 * open)
        camera.lookAt(0, 0, 0)
        renderer.render(scene, camera)
        // adaptive resolution: if frames come in slow, render fewer pixels
        const now = performance.now()
        if (lastFrame && now - lastFrame < 100) {
          slow = slow * 0.9 + (now - lastFrame) * 0.1
          if (++frames > 30 && slow > 24 && dpr > 0.75) {
            dpr = Math.max(0.75, dpr - 0.25)
            renderer.setPixelRatio(dpr)
            resize()
            frames = 0
            slow = 16
          }
        }
        lastFrame = now
        if (first) { first = false; host.classList.add('is-live') }
      })

      cleanup = () => {
        renderer.setAnimationLoop(null)
        ro.disconnect()
        vis.disconnect()
        window.removeEventListener('scroll', readScroll)
        window.removeEventListener('pointermove', onMove)
        scene.traverse((o) => { const m = o as T.Mesh; if (m.isMesh) m.geometry.dispose() })
        ;[slatMat, backMat, bronze, glowMat].forEach((m) => m.dispose())
        slatGeo.dispose()
        wood.dispose()
        bump.dispose()
        pmrem.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    })().catch(() => { if (!disposed) setMode('static') })

    return () => { disposed = true; cleanup() }
  }, [])

  return (
    <div ref={wrap} className={mode === 'static' ? 'intro intro--static is-revealed' : 'intro'}>
      <div className="intro__sticky">
        {children}
        {mode === '3d' && <>
          <div ref={stage} className="intro__stage" aria-hidden="true" />
          <div ref={plate} className="intro__plate" aria-hidden="true">
            <span>Terra Savanna · House of Interior</span>
            <strong>Selamat <em>datang.</em></strong>
            <small>Scroll untuk membuka <ArrowDown size={14} /></small>
          </div>
        </>}
      </div>
    </div>
  )
}

'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Box, Move3d } from 'lucide-react'
import type * as T from 'three'
import cameras from '@/data/skyhouse-cameras.json'

type Shot = { pos: number[]; target: number[]; fov: number }
const shots = cameras as Record<string, Shot>

export const ROOMS = [
  { key: 'overview', label: 'Denah 3D', caption: 'Lihat seluruh unit dari atas — geser untuk memutar, scroll atau cubit untuk zoom.' },
  { key: 'Living', label: 'Ruang keluarga', caption: 'C-sofa, rug wol, dan media wall Calacatta dengan lampu tersembunyi.' },
  { key: 'Media', label: 'Media wall', caption: 'Panel Calacatta Oro dan rak walnut dengan LED amber.' },
  { key: 'Dining', label: 'Ruang makan', caption: 'Meja kayu, kursi cognac, dan panel walnut vertikal.' },
  { key: 'Kitchen', label: 'Dapur', caption: 'Kabinet graphite, backsplash kayu, dan concealed hood.' },
  { key: 'Island', label: 'Slim island', caption: 'Island ramping travertine sebagai pembatas dapur dan ruang makan.' },
  { key: 'Foyer', label: 'Foyer', caption: 'Area masuk dengan rak sepatu dan showcase.' },
  { key: 'Master', label: 'Kamar utama', caption: 'Headboard ivory, panel walnut, dan lampu gantung bronze.' },
  { key: 'Wardrobe', label: 'Wardrobe kaca', caption: 'Lemari pakaian kaca low-iron dengan lampu di setiap rak.' },
  { key: 'Single', label: 'Kamar kedua', caption: 'Kamar kedua yang ringkas untuk anak atau tamu.' },
  { key: 'Bath', label: 'Kamar mandi', caption: 'Vanity custom dan cermin di kamar mandi.' },
] as const

const OVERVIEW: Shot = { pos: [-5.5, 13, 7], target: [3.4, 0, -4.4], fov: 38 }
const CENTER = [3.4, 0, -4.4]
/** Pull the overview camera back on narrow (portrait) screens so the whole unit fits. */
const overviewFor = (aspect: number): Shot => {
  const k = aspect < 1 ? 1 + (1 - aspect) * 0.9 : 1
  return { ...OVERVIEW, pos: OVERVIEW.pos.map((v, i) => OVERVIEW.target[i] + (v - OVERVIEW.target[i]) * k) }
}

export function SkyhouseTour({ poster = '/gallery/skyhouse-oak-render/living.webp', compact = false }: { poster?: string; compact?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const goRef = useRef<(key: string) => void>(() => {})
  const startRef = useRef<() => void>(() => {})
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [progress, setProgress] = useState(0)
  const [room, setRoom] = useState<string>('overview')

  useEffect(() => {
    const el = host.current
    if (!el) return
    let disposed = false
    let cleanup = () => {}

    const start = async () => {
      setState('loading')
      try {
        const THREE = await import('three')
        const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
        const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
        const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js')
        const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
        if (disposed) return

        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        // Hi-DPI screens already look sharp without MSAA; capping the ratio keeps phones cool.
        let dpr = Math.min(window.devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.25 : 1.5)
        const renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.4, powerPreference: 'high-performance' })
        renderer.setPixelRatio(dpr)
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.05
        renderer.domElement.className = 'tour__canvas'
        renderer.domElement.setAttribute('aria-label', 'Model 3D interaktif apartemen Sky House BSD')
        el.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        scene.background = new THREE.Color('#ebe5dd')
        const pmrem = new THREE.PMREMGenerator(renderer)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
        scene.environmentIntensity = 0.75
        scene.add(new THREE.HemisphereLight('#fff6ea', '#8a7766', 1.1))
        const sun = new THREE.DirectionalLight('#ffe7c7', 1.6)
        sun.position.set(-6, 14, 8)
        scene.add(sun)

        const camera = new THREE.PerspectiveCamera(OVERVIEW.fov, 1, 0.05, 200)
        camera.position.fromArray(overviewFor(el.clientWidth / Math.max(1, el.clientHeight)).pos)
        const controls = new OrbitControls(camera, renderer.domElement)
        controls.target.fromArray(OVERVIEW.target)
        controls.enableDamping = true
        controls.dampingFactor = 0.08
        controls.enablePan = false
        controls.autoRotate = !reduce
        controls.autoRotateSpeed = 0.45
        const overviewLimits = () => {
          controls.enableZoom = true
          controls.minDistance = 7
          controls.maxDistance = 34
          controls.minPolarAngle = 0.15
          controls.maxPolarAngle = 1.2
          controls.rotateSpeed = 0.7
        }
        overviewLimits()
        controls.addEventListener('start', () => { controls.autoRotate = false })

        const draco = new DRACOLoader().setDecoderPath('/draco/')
        const loader = new GLTFLoader().setDRACOLoader(draco)
        const gltf = await loader.loadAsync('/3d/skyhouse.glb', (e) => { if (e.total) setProgress(e.loaded / e.total) })
        if (disposed) { renderer.dispose(); return }

        const ceilings: T.Object3D[] = []
        gltf.scene.traverse((obj) => {
          if (obj.name.startsWith('Ceiling')) ceilings.push(obj)
          const mesh = obj as T.Mesh
          if (!mesh.isMesh) return
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          for (const mat of mats as T.MeshStandardMaterial[]) {
            if (/glass|low iron|clear/i.test(mat.name)) { mat.transparent = true; mat.opacity = 0.18; mat.depthWrite = false; mat.roughness = 0.05 }
            else if (/mirror/i.test(mat.name)) { mat.metalness = 1; mat.roughness = 0.04; mat.color.set('#dfe3e6') }
            else if (/daylight/i.test(mat.name)) { mat.transparent = true; mat.opacity = 0.35; mat.depthWrite = false }
            else if (/screen|steel|graphite satin/i.test(mat.name)) mat.roughness = Math.min(mat.roughness, 0.35)
            else mat.roughness = Math.max(mat.roughness, 0.55)
            mat.envMapIntensity = 0.9
          }
        })
        scene.add(gltf.scene)

        const resize = () => {
          const { clientWidth: w, clientHeight: h } = el
          renderer.setSize(w, h, false)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          dirty = true
        }
        let dirty = true
        const ro = new ResizeObserver(resize)
        ro.observe(el)
        resize()

        // Camera transitions between the room cameras exported from Blender.
        let tween: { from: Shot; to: Shot; t: number; start: number; dur: number; done: () => void } | null = null
        const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
        goRef.current = (key: string) => {
          const to = key === 'overview' ? overviewFor(camera.aspect) : shots[key]
          if (!to) return
          controls.autoRotate = false
          controls.enabled = false
          const from: Shot = { pos: camera.position.toArray(), target: controls.target.toArray(), fov: camera.fov }
          const done = () => {
            controls.enabled = true
            if (key === 'overview') { overviewLimits(); return }
            // first-person look-around: orbit a point just in front of the eye
            const dir = new THREE.Vector3().fromArray(to.target).sub(new THREE.Vector3().fromArray(to.pos)).normalize()
            controls.target.copy(camera.position).addScaledVector(dir, 0.05)
            controls.enableZoom = false
            controls.minDistance = controls.maxDistance = 0.05
            controls.minPolarAngle = 0.6
            controls.maxPolarAngle = 2.3
            controls.rotateSpeed = -0.35
          }
          controls.minDistance = 0
          controls.maxDistance = Infinity
          controls.minPolarAngle = 0
          controls.maxPolarAngle = Math.PI
          tween = { from, to, t: 0, start: performance.now(), dur: reduce ? 10 : 1900, done }
        }

        const tmpA = new THREE.Vector3()
        const tmpB = new THREE.Vector3()
        let visible = true
        let lastFrame = 0
        let slow = 16
        let frames = 0
        const vis = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
        vis.observe(el)
        renderer.setAnimationLoop(() => {
          if (!visible) return
          if (tween) {
            tween.t = Math.min(1, (performance.now() - tween.start) / tween.dur)
            const k = ease(tween.t)
            // arc the path upward when flying between overview and rooms
            const lift = Math.sin(Math.PI * k) * (tween.from.pos[1] > 4 || tween.to.pos[1] > 4 ? 1.5 : 0.6)
            camera.position.lerpVectors(tmpA.fromArray(tween.from.pos), tmpB.fromArray(tween.to.pos), k)
            camera.position.y += lift
            controls.target.lerpVectors(tmpA.fromArray(tween.from.target), tmpB.fromArray(tween.to.target), k)
            camera.fov = tween.from.fov + (tween.to.fov - tween.from.fov) * k
            camera.updateProjectionMatrix()
            camera.lookAt(controls.target)
            if (tween.t >= 1) { const done = tween.done; tween = null; done() }
            dirty = true
          } else if (controls.update()) dirty = true
          // render on demand: an idle camera costs nothing
          if (!dirty) return
          dirty = false
          // adaptive resolution: drop the pixel ratio on devices that can't keep up
          const now = performance.now()
          if (lastFrame && now - lastFrame < 100) {
            slow = slow * 0.9 + (now - lastFrame) * 0.1
            if (++frames > 40 && slow > 26 && dpr > 0.8) {
              dpr = Math.max(0.75, dpr - 0.25)
              renderer.setPixelRatio(dpr)
              resize()
              frames = 0
              slow = 16
            }
          }
          lastFrame = now
          const inside = camera.position.y < 2.9 && camera.position.distanceTo(tmpA.fromArray(CENTER).setY(camera.position.y)) < 8
          for (const c of ceilings) c.visible = inside
          renderer.render(scene, camera)
        })
        setState('ready')

        cleanup = () => {
          renderer.setAnimationLoop(null)
          ro.disconnect()
          vis.disconnect()
          controls.dispose()
          draco.dispose()
          pmrem.dispose()
          scene.traverse((obj) => {
            const mesh = obj as T.Mesh
            if (!mesh.isMesh) return
            mesh.geometry.dispose()
            ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => m.dispose())
          })
          renderer.dispose()
          renderer.domElement.remove()
        }
      } catch (error) {
        console.error(error)
        if (!disposed) setState('error')
      }
    }

    let started = false
    const once = () => { if (!started) { started = true; start() } }
    startRef.current = once
    // On the homepage the model loads only on request; on the tour page, as it scrolls into view.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      once()
    }, { rootMargin: '200px 0px' })
    if (!compact) io.observe(el)
    return () => { disposed = true; io.disconnect(); cleanup() }
  }, [compact])

  const go = (key: string) => { setRoom(key); goRef.current(key) }
  const current = ROOMS.find((r) => r.key === room) ?? ROOMS[0]

  return (
    <div className={compact ? 'tour tour--compact' : 'tour'}>
      <div className="tour__stage" ref={host}>
        {state !== 'ready' && (
          <div className="tour__poster">
            <Image src={poster} alt="Render interior apartemen Sky House BSD karya Terra Savanna" fill sizes="(min-width: 900px) 80vw, 100vw" />
            {!(state === 'idle' && compact) && <div className="tour__status">
              {state === 'error' ? <span>Model 3D tidak dapat dimuat di perangkat ini.</span> : <>
                <Box size={18} />
                <span>{state === 'loading' ? `Memuat model 3D… ${Math.round(progress * 100)}%` : 'Model 3D siap dimuat'}</span>
                <i style={{ transform: `scaleX(${progress})` }} />
              </>}
            </div>}
            {state === 'idle' && compact && (
              <button type="button" className="tour__start" onClick={() => startRef.current()}>
                <Move3d size={18} /> Mulai tur 3D
              </button>
            )}
          </div>
        )}
        {state === 'ready' && <p className="tour__hint"><Move3d size={15} /> {room === 'overview' ? 'Geser untuk memutar' : 'Geser untuk melihat sekeliling'}</p>}
      </div>
      <div className="tour__panel">
        <div className="tour__rooms" role="toolbar" aria-label="Pilih ruangan">
          {ROOMS.map((r) => (
            <button key={r.key} type="button" className={r.key === room ? 'active' : ''} aria-pressed={r.key === room} disabled={state !== 'ready'} onClick={() => go(r.key)}>{r.label}</button>
          ))}
        </div>
        <p className="tour__caption" aria-live="polite"><strong>{current.label}.</strong> {current.caption}</p>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useRef, useState } from 'react'

export type Category = { id: number; name: string; item_count: number }
export type Item = { id: number; name: string; unit: string; category_id: number | null; category: string | null; color: string | null; size: 'besar' | 'kecil' | null; weight_kg: number | null; length_cm: number | null; width_cm: number | null; height_cm: number | null; total_in: number; total_out: number }
export type Move = { id: number; item_id: number; item_name: string; item_color: string | null; item_size: string | null; unit: string; kind: 'in' | 'out'; qty: number; move_date: string; person: string | null; note: string | null; has_photo: boolean }

type Ctx = {
  categories: Category[]; items: Item[]; moves: Move[]; loading: boolean; error: string; setError: (e: string) => void
  call: (payload: Record<string, unknown>) => Promise<boolean>
  loadPhoto: (id: number) => Promise<string | null>
}

const StockContext = createContext<Ctx | null>(null)
export const useStock = () => useContext(StockContext)!

export const today = () => new Date().toLocaleDateString('en-CA')
export const fmt = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 })
export const fmtDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
export const stockOf = (i: Item) => i.total_in - i.total_out
export const sizeLabel = (s: string | null) => (s === 'besar' ? 'Besar' : s === 'kecil' ? 'Kecil' : '—')
export function dimensions(i: Item) {
  const parts = [i.length_cm, i.width_cm, i.height_cm]
  if (parts.every((p) => p === null)) return '—'
  return `${parts.map((p) => (p === null ? '?' : fmt(p))).join(' × ')} cm`
}
export const weight = (i: Item) => (i.weight_kg === null ? '—' : `${fmt(i.weight_kg)} kg`)
export const itemLabel = (i: Item) => [i.name, i.color, sizeLabel(i.size)].filter((x) => x && x !== '—').join(' · ')

/** Shrinks a photo in the browser so it fits comfortably in the database. */
export function compressImage(file: File, maxSide = 1600, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Foto tidak bisa dibaca.')) }
    img.src = url
  })
}

export function PhotoInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const { setError } = useStock()
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try { onChange(await compressImage(file)) } catch { setError('Foto tidak bisa dibaca. Coba foto lain.') } finally { setBusy(false) }
  }
  useEffect(() => { if (!value && ref.current) ref.current.value = '' }, [value])
  return (
    <div className="stock-photo-input">
      <span>Foto bukti</span>
      {value && <img src={value} alt="Pratinjau foto bukti" />}
      <label className="btn btn--ghost">
        {busy ? 'Memproses foto...' : value ? 'Ganti foto' : 'Ambil / pilih foto'}
        <input ref={ref} type="file" accept="image/*" onChange={pick} hidden />
      </label>
    </div>
  )
}

export function PhotoButton({ move }: { move: Move }) {
  const { loadPhoto } = useStock()
  const [photo, setPhoto] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (!move.has_photo) return <span className="stock-muted">—</span>
  return (
    <>
      <button className="stock-link" disabled={busy} onClick={async () => { setBusy(true); setPhoto(await loadPhoto(move.id)); setBusy(false) }}>{busy ? 'Memuat...' : 'Lihat foto'}</button>
      {photo && (
        <div className="stock-modal" onClick={() => setPhoto(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={photo} alt={`Bukti ${move.kind === 'in' ? 'masuk' : 'keluar'} ${move.item_name}`} />
            <figcaption>{move.kind === 'in' ? 'Masuk' : 'Keluar'} · {move.item_name} · {fmt(move.qty)} {move.unit} · {fmtDate(move.move_date)}{move.person ? ` · ${move.person}` : ''}</figcaption>
            <button className="btn btn--light" onClick={() => setPhoto(null)}>Tutup</button>
          </figure>
        </div>
      )}
    </>
  )
}

const NAV = [
  { href: '/db-ts-stock', label: 'Stok' },
  { href: '/db-ts-stock/kategori', label: 'Kategori' },
  { href: '/db-ts-stock/masuk', label: 'Barang masuk' },
  { href: '/db-ts-stock/keluar', label: 'Barang keluar' },
]

const FORM_PAGES = ['/db-ts-stock/masuk', '/db-ts-stock/keluar']

export function StockProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [password, setPassword] = useState('')
  const [authorized, setAuthorized] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [moves, setMoves] = useState<Move[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function post(payload: Record<string, unknown>) {
    const response = await fetch('/api/admin/stock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password, ...payload }) })
    return { ok: response.ok, data: await response.json() }
  }

  async function call(payload: Record<string, unknown>) {
    setLoading(true); setError('')
    try {
      const { ok, data } = await post(payload)
      if (!ok) { setError(data.error); return false }
      setCategories(data.categories); setItems(data.items); setMoves(data.moves); return true
    } catch { setError('Koneksi gagal. Coba lagi.'); return false } finally { setLoading(false) }
  }

  async function loadPhoto(id: number) {
    try { const { ok, data } = await post({ action: 'photo', id }); if (!ok) { setError(data.error); return null } return data.photo } catch { setError('Foto gagal dimuat.'); return null }
  }

  useEffect(() => setError(''), [pathname])

  async function login(e: React.FormEvent) { e.preventDefault(); if (await call({ action: 'list' })) setAuthorized(true) }

  if (!authorized) return <main className="admin-page"><div className="admin-login"><p className="eyebrow">Terra Savanna · Private</p><h1>Stok barang</h1><p>Masukkan password untuk membuka pendataan stok.</p><form onSubmit={login}><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required /></label><button className="btn btn--dark" disabled={loading}>{loading ? 'Memeriksa...' : 'Masuk'}</button>{error && <p className="admin-error">{error}</p>}</form></div></main>

  const current = NAV.find((n) => n.href === pathname)
  return (
    <StockContext.Provider value={{ categories, items, moves, loading, error, setError, call, loadPhoto }}>
      <main className="admin-page">
        <div className="admin-shell">
          <div className="admin-header">
            <div><p className="eyebrow">Pendataan stok</p><h1>{current?.label ?? 'Stok'}</h1></div>
            <button className="btn btn--ghost" onClick={() => { setAuthorized(false); setPassword(''); setCategories([]); setItems([]); setMoves([]) }}>Keluar</button>
          </div>
          <nav className="stock-tabs">{NAV.map((n) => <Link key={n.href} href={n.href} className={pathname === n.href ? 'is-active' : ''}>{n.label}</Link>)}</nav>
          {error && !FORM_PAGES.includes(pathname) && <p className="admin-error stock-error">{error}</p>}
          {children}
        </div>
      </main>
    </StockContext.Provider>
  )
}

'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PhotoButton, PhotoInput, fmt, fmtDate, itemLabel, stockOf, today, useStock } from '../stock-context'

const emptyItem = { name: '', categoryId: '', color: '', size: '', unit: 'pcs', weight: '', length: '', width: '', height: '' }

export default function IncomingPage() {
  const { categories, items, moves, loading, error, call, setError } = useStock()
  const [mode, setMode] = useState<'new' | 'existing'>(items.length ? 'existing' : 'new')
  const [itemId, setItemId] = useState('')
  const [item, setItem] = useState(emptyItem)
  const [move, setMove] = useState({ qty: '', date: today(), person: '', note: '' })
  const [photo, setPhoto] = useState('')

  const recent = moves.filter((m) => m.kind === 'in').slice(0, 15)
  const selected = items.find((i) => String(i.id) === itemId)
  const unit = mode === 'existing' ? selected?.unit : item.unit

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!photo) return setError('Foto bukti wajib dilampirkan.')
    if (mode === 'new' && !item.size) return setError('Pilih ukuran barang: besar atau kecil.')
    const ok = await call({ action: 'addIn', ...move, photo, ...(mode === 'existing' ? { itemId } : { item }) })
    if (ok) { setMove({ ...move, qty: '', person: '', note: '' }); setPhoto(''); setItem(emptyItem); setItemId('') }
  }

  if (categories.length === 0) return (
    <div className="stock-form stock-empty-state">
      <h2>Buat kategori dulu</h2>
      <p className="stock-hint">Setiap barang masuk harus punya kategori. Belum ada kategori yang dibuat.</p>
      <Link href="/db-ts-stock/kategori" className="btn btn--dark">Buat kategori</Link>
    </div>
  )

  return (
    <div className="stock-grid is-wide">
      <form className="stock-form" onSubmit={submit}>
        <h2>Catat barang masuk</h2>
        <div className="stock-segment">
          <button type="button" className={mode === 'existing' ? 'is-active' : ''} onClick={() => setMode('existing')} disabled={!items.length}>Barang sudah ada</button>
          <button type="button" className={mode === 'new' ? 'is-active' : ''} onClick={() => setMode('new')}>Barang baru</button>
        </div>

        {mode === 'existing' ? (
          <label>Barang
            <select value={itemId} onChange={(e) => setItemId(e.target.value)} required>
              <option value="">Pilih barang</option>
              {categories.map((c) => { const list = items.filter((i) => i.category_id === c.id); return list.length ? <optgroup key={c.id} label={c.name}>{list.map((i) => <option key={i.id} value={i.id}>{itemLabel(i)} (sisa {fmt(stockOf(i))} {i.unit})</option>)}</optgroup> : null })}
            </select>
          </label>
        ) : (
          <>
            <label>Nama barang<input value={item.name} onChange={(e) => setItem({ ...item, name: e.target.value })} required /></label>
            <label>Kategori
              <select value={item.categoryId} onChange={(e) => setItem({ ...item, categoryId: e.target.value })} required>
                <option value="">Pilih kategori</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <Link href="/db-ts-stock/kategori" className="stock-link stock-sublink">+ Buat kategori baru</Link>
            </label>
            <div className="stock-row">
              <label>Warna<input value={item.color} onChange={(e) => setItem({ ...item, color: e.target.value })} required /></label>
              <label>Satuan<input value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })} placeholder="pcs, lembar, kg" required /></label>
            </div>
            <fieldset className="stock-radio"><legend>Ukuran barang</legend>
              {(['besar', 'kecil'] as const).map((s) => <label key={s}><input type="radio" name="size" value={s} checked={item.size === s} onChange={() => setItem({ ...item, size: s })} /> {s === 'besar' ? 'Barang besar' : 'Barang kecil'}</label>)}
            </fieldset>
            <details className="stock-optional">
              <summary>Berat &amp; dimensi (opsional)</summary>
              <label>Berat (kg)<input type="number" min="0" step="any" value={item.weight} onChange={(e) => setItem({ ...item, weight: e.target.value })} /></label>
              <div className="stock-row is-3">
                <label>Panjang (cm)<input type="number" min="0" step="any" value={item.length} onChange={(e) => setItem({ ...item, length: e.target.value })} /></label>
                <label>Lebar (cm)<input type="number" min="0" step="any" value={item.width} onChange={(e) => setItem({ ...item, width: e.target.value })} /></label>
                <label>Tinggi (cm)<input type="number" min="0" step="any" value={item.height} onChange={(e) => setItem({ ...item, height: e.target.value })} /></label>
              </div>
            </details>
          </>
        )}

        <hr />
        <div className="stock-row">
          <label>Jumlah{unit ? ` (${unit})` : ''}<input type="number" min="0" step="any" value={move.qty} onChange={(e) => setMove({ ...move, qty: e.target.value })} required /></label>
          <label>Tanggal<input type="date" value={move.date} onChange={(e) => setMove({ ...move, date: e.target.value })} required /></label>
        </div>
        <label>Diterima oleh / supplier (opsional)<input value={move.person} onChange={(e) => setMove({ ...move, person: e.target.value })} /></label>
        <label>Keterangan (opsional)<input value={move.note} onChange={(e) => setMove({ ...move, note: e.target.value })} placeholder="No. nota, dll." /></label>
        <PhotoInput value={photo} onChange={setPhoto} />
        {error && <p className="admin-error">{error}</p>}
        <button className="btn btn--dark" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan barang masuk'}</button>
      </form>

      <div className="admin-table-wrap">
        <div className="stock-toolbar"><h2>Barang masuk terakhir</h2></div>
        <table className="stock-table">
          <thead><tr><th>Tanggal</th><th>Barang</th><th className="num">Jumlah</th><th>Diterima / supplier</th><th>Bukti</th></tr></thead>
          <tbody>{recent.map((m) => <tr key={m.id}><td>{fmtDate(m.move_date)}</td><td>{m.item_name}{m.item_color ? ` · ${m.item_color}` : ''}</td><td className="num">{fmt(m.qty)} {m.unit}</td><td>{m.person || '—'}</td><td><PhotoButton move={m} /></td></tr>)}</tbody>
        </table>
        {recent.length === 0 && <p className="admin-empty">Belum ada barang masuk.</p>}
      </div>
    </div>
  )
}

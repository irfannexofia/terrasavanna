'use client'

import { useMemo, useState } from 'react'
import { PhotoButton, PhotoInput, dimensions, fmt, fmtDate, sizeLabel, stockOf, today, useStock, weight, type Item } from '../stock-context'

export default function OutgoingPage() {
  const { categories, items, moves, loading, error, call, setError } = useStock()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [size, setSize] = useState('')
  const [picked, setPicked] = useState<Item | null>(null)
  const [move, setMove] = useState({ qty: '', date: today(), person: '', note: '' })
  const [photo, setPhoto] = useState('')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((i) => (!category || String(i.category_id) === category) && (!size || i.size === size) && (!q || [i.name, i.color, i.category].some((v) => v?.toLowerCase().includes(q))))
  }, [items, query, category, size])
  const recent = moves.filter((m) => m.kind === 'out').slice(0, 15)
  const current = picked ? items.find((i) => i.id === picked.id) ?? picked : null

  function open(i: Item) { setPicked(i); setMove({ qty: '', date: today(), person: '', note: '' }); setPhoto(''); setError('') }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!current) return
    if (!photo) return setError('Foto bukti wajib dilampirkan.')
    if (await call({ action: 'addOut', itemId: current.id, ...move, photo })) setPicked(null)
  }

  return (
    <div className="stock-stack">
      <div className="stock-toolbar is-filters">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, warna, kategori..." />
        <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Semua kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={size} onChange={(e) => setSize(e.target.value)}><option value="">Besar &amp; kecil</option><option value="besar">Barang besar</option><option value="kecil">Barang kecil</option></select>
      </div>

      <div className="stock-cards">
        {visible.map((i) => {
          const left = stockOf(i)
          return (
            <article key={i.id} className={`stock-card${left <= 0 ? ' is-empty' : ''}`}>
              <p className="eyebrow">{i.category || 'Tanpa kategori'}</p>
              <h3>{i.name}</h3>
              <dl>
                <dt>Warna</dt><dd>{i.color || '—'}</dd>
                <dt>Ukuran</dt><dd>{sizeLabel(i.size)}</dd>
                <dt>Berat</dt><dd>{weight(i)}</dd>
                <dt>Dimensi</dt><dd>{dimensions(i)}</dd>
              </dl>
              <p className="stock-card__left"><span>Sisa stok</span><strong>{fmt(left)} {i.unit}</strong></p>
              <button className="btn btn--dark btn--block" onClick={() => open(i)} disabled={left <= 0}>{left <= 0 ? 'Stok habis' : 'Keluarkan'}</button>
            </article>
          )
        })}
      </div>
      {visible.length === 0 && <p className="admin-empty">{items.length ? 'Tidak ada barang yang cocok.' : 'Belum ada barang. Catat dulu di halaman Barang masuk.'}</p>}

      <section className="admin-table-wrap">
        <div className="stock-toolbar"><h2>Barang keluar terakhir</h2></div>
        <table className="stock-table">
          <thead><tr><th>Tanggal</th><th>Barang</th><th className="num">Jumlah</th><th>Diambil oleh</th><th>Keterangan</th><th>Bukti</th></tr></thead>
          <tbody>{recent.map((m) => <tr key={m.id}><td>{fmtDate(m.move_date)}</td><td>{m.item_name}{m.item_color ? ` · ${m.item_color}` : ''}</td><td className="num">{fmt(m.qty)} {m.unit}</td><td>{m.person || '—'}</td><td>{m.note || '—'}</td><td><PhotoButton move={m} /></td></tr>)}</tbody>
        </table>
        {recent.length === 0 && <p className="admin-empty">Belum ada barang keluar.</p>}
      </section>

      {current && (
        <div className="stock-modal" onClick={() => setPicked(null)}>
          <form className="stock-form stock-dialog" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
            <h2>Keluarkan barang</h2>
            <div className="stock-summary">
              <strong>{current.name}</strong>
              <span>{current.category} · {current.color} · {sizeLabel(current.size)}</span>
              <span>Berat {weight(current)} · Dimensi {dimensions(current)}</span>
              <span>Sisa stok: <b>{fmt(stockOf(current))} {current.unit}</b></span>
            </div>
            <div className="stock-row">
              <label>Jumlah ({current.unit})<input type="number" min="0" max={stockOf(current)} step="any" value={move.qty} onChange={(e) => setMove({ ...move, qty: e.target.value })} required autoFocus /></label>
              <label>Tanggal<input type="date" value={move.date} onChange={(e) => setMove({ ...move, date: e.target.value })} required /></label>
            </div>
            <label>Diambil oleh<input value={move.person} onChange={(e) => setMove({ ...move, person: e.target.value })} placeholder="Nama yang mengambil" required /></label>
            <label>Keterangan (opsional)<input value={move.note} onChange={(e) => setMove({ ...move, note: e.target.value })} placeholder="Untuk proyek / lokasi" /></label>
            <PhotoInput value={photo} onChange={setPhoto} />
            {error && <p className="admin-error">{error}</p>}
            <div className="stock-row">
              <button type="button" className="btn btn--ghost" onClick={() => setPicked(null)}>Batal</button>
              <button className="btn btn--dark" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan barang keluar'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

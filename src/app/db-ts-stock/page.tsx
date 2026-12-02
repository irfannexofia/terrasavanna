'use client'

import { useMemo, useState } from 'react'
import { PhotoButton, dimensions, fmt, fmtDate, sizeLabel, stockOf, useStock, weight, type Move } from './stock-context'

export default function StockOverviewPage() {
  const { categories, items, moves, loading, call } = useStock()
  const [category, setCategory] = useState('')
  const [kind, setKind] = useState<'' | 'in' | 'out'>('')
  const [itemFilter, setItemFilter] = useState('')

  const visibleItems = useMemo(() => items.filter((i) => !category || String(i.category_id) === category), [items, category])
  const visibleMoves = useMemo(() => moves.filter((m) => (!kind || m.kind === kind) && (!itemFilter || String(m.item_id) === itemFilter)), [moves, kind, itemFilter])

  async function remove(m: Move) {
    if (!confirm(`Hapus catatan ${m.kind === 'in' ? 'masuk' : 'keluar'} ${fmt(m.qty)} ${m.unit} ${m.item_name}?`)) return
    await call({ action: 'deleteMove', id: m.id })
  }

  return (
    <div className="stock-stack">
      <section className="admin-table-wrap">
        <div className="stock-toolbar">
          <h2>Sisa stok</h2>
          <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Semua kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </div>
        <table className="stock-table">
          <thead><tr><th>Barang</th><th>Kategori</th><th>Warna</th><th>Ukuran</th><th>Berat</th><th>Dimensi (P × L × T)</th><th className="num">Masuk</th><th className="num">Keluar</th><th className="num">Sisa</th></tr></thead>
          <tbody>{visibleItems.map((i) => { const left = stockOf(i); return <tr key={i.id}><td>{i.name}</td><td>{i.category || '—'}</td><td>{i.color || '—'}</td><td>{sizeLabel(i.size)}</td><td>{weight(i)}</td><td>{dimensions(i)}</td><td className="num">{fmt(i.total_in)}</td><td className="num">{fmt(i.total_out)}</td><td className={`num stock-left${left <= 0 ? ' is-empty' : ''}`}>{fmt(left)} {i.unit}</td></tr> })}</tbody>
        </table>
        {visibleItems.length === 0 && <p className="admin-empty">Belum ada barang. Catat barang pertama di halaman Barang masuk.</p>}
      </section>

      <section className="admin-table-wrap">
        <div className="stock-toolbar">
          <h2>Riwayat</h2>
          <select value={kind} onChange={(e) => setKind(e.target.value as '' | 'in' | 'out')}><option value="">Masuk &amp; keluar</option><option value="in">Masuk saja</option><option value="out">Keluar saja</option></select>
          <select value={itemFilter} onChange={(e) => setItemFilter(e.target.value)}><option value="">Semua barang</option>{items.map((i) => <option key={i.id} value={i.id}>{i.name}{i.color ? ` · ${i.color}` : ''}</option>)}</select>
        </div>
        <table className="stock-table">
          <thead><tr><th>Tanggal</th><th>Jenis</th><th>Barang</th><th className="num">Jumlah</th><th>Penerima / pengambil</th><th>Keterangan</th><th>Bukti</th><th></th></tr></thead>
          <tbody>{visibleMoves.map((m) => <tr key={m.id}><td>{fmtDate(m.move_date)}</td><td><span className={`stock-badge is-${m.kind}`}>{m.kind === 'in' ? 'Masuk' : 'Keluar'}</span></td><td>{m.item_name}{m.item_color ? ` · ${m.item_color}` : ''}</td><td className="num">{fmt(m.qty)} {m.unit}</td><td>{m.person || '—'}</td><td>{m.note || '—'}</td><td><PhotoButton move={m} /></td><td><button className="stock-link is-danger" onClick={() => remove(m)} disabled={loading}>Hapus</button></td></tr>)}</tbody>
        </table>
        {visibleMoves.length === 0 && <p className="admin-empty">Belum ada catatan.</p>}
      </section>
    </div>
  )
}

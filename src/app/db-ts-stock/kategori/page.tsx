'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useStock, type Category } from '../stock-context'

export default function CategoryPage() {
  const { categories, loading, call } = useStock()
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null)

  async function add(e: React.FormEvent) { e.preventDefault(); if (await call({ action: 'addCategory', name })) setName('') }
  async function rename(e: React.FormEvent) { e.preventDefault(); if (editing && await call({ action: 'renameCategory', ...editing })) setEditing(null) }
  async function remove(c: Category) { if (confirm(`Hapus kategori "${c.name}"?`)) await call({ action: 'deleteCategory', id: c.id }) }

  return (
    <div className="stock-grid">
      <form className="stock-form" onSubmit={add}>
        <h2>Buat kategori</h2>
        <p className="stock-hint">Buat kategori dulu sebelum mencatat barang baru. Contoh: Kayu, HPL, Hardware, Kain.</p>
        <label>Nama kategori<input value={name} onChange={(e) => setName(e.target.value)} required autoFocus /></label>
        <button className="btn btn--dark" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan kategori'}</button>
        {categories.length > 0 && <Link href="/db-ts-stock/masuk" className="stock-link">Lanjut catat barang masuk →</Link>}
      </form>
      <div className="admin-table-wrap">
        <table className="stock-table">
          <thead><tr><th>Kategori</th><th className="num">Jumlah barang</th><th></th></tr></thead>
          <tbody>{categories.map((c) => <tr key={c.id}>
            <td>{editing?.id === c.id
              ? <form className="stock-inline" onSubmit={rename}><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} autoFocus required /><button className="stock-link" disabled={loading}>Simpan</button><button type="button" className="stock-link" onClick={() => setEditing(null)}>Batal</button></form>
              : c.name}</td>
            <td className="num">{c.item_count}</td>
            <td className="stock-actions">{editing?.id !== c.id && <><button className="stock-link" onClick={() => setEditing({ id: c.id, name: c.name })}>Ubah</button>{c.item_count === 0 && <button className="stock-link is-danger" onClick={() => remove(c)} disabled={loading}>Hapus</button>}</>}</td>
          </tr>)}</tbody>
        </table>
        {categories.length === 0 && <p className="admin-empty">Belum ada kategori.</p>}
      </div>
    </div>
  )
}

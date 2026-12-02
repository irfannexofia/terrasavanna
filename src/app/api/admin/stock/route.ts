import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

const ADMIN_PASSWORD = 'akan010101'
const MAX_PHOTO_LENGTH = 3_000_000

async function ensureTables() {
  await sql`CREATE TABLE IF NOT EXISTS stock_categories (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW())`
  await sql`CREATE TABLE IF NOT EXISTS stock_items (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, unit TEXT NOT NULL DEFAULT 'pcs', created_at TIMESTAMPTZ DEFAULT NOW())`
  await sql`ALTER TABLE stock_items DROP CONSTRAINT IF EXISTS stock_items_name_key`
  await sql`ALTER TABLE stock_items ADD COLUMN IF NOT EXISTS category_id BIGINT REFERENCES stock_categories(id), ADD COLUMN IF NOT EXISTS color TEXT, ADD COLUMN IF NOT EXISTS size TEXT, ADD COLUMN IF NOT EXISTS weight_kg NUMERIC, ADD COLUMN IF NOT EXISTS length_cm NUMERIC, ADD COLUMN IF NOT EXISTS width_cm NUMERIC, ADD COLUMN IF NOT EXISTS height_cm NUMERIC`
  await sql`CREATE TABLE IF NOT EXISTS stock_moves (id BIGSERIAL PRIMARY KEY, item_id BIGINT NOT NULL REFERENCES stock_items(id) ON DELETE CASCADE, kind TEXT NOT NULL CHECK (kind IN ('in', 'out')), qty NUMERIC NOT NULL CHECK (qty > 0), move_date DATE NOT NULL, person TEXT, note TEXT, created_at TIMESTAMPTZ DEFAULT NOW())`
  await sql`ALTER TABLE stock_moves ADD COLUMN IF NOT EXISTS photo TEXT`
}

async function snapshot() {
  const categories = await sql`SELECT c.id, c.name, COUNT(i.id)::int AS item_count FROM stock_categories c LEFT JOIN stock_items i ON i.category_id = c.id GROUP BY c.id ORDER BY c.name`
  const items = await sql`SELECT i.id, i.name, i.unit, i.category_id, c.name AS category, i.color, i.size,
      i.weight_kg::float AS weight_kg, i.length_cm::float AS length_cm, i.width_cm::float AS width_cm, i.height_cm::float AS height_cm,
      COALESCE(SUM(CASE WHEN m.kind = 'in' THEN m.qty END), 0)::float AS total_in,
      COALESCE(SUM(CASE WHEN m.kind = 'out' THEN m.qty END), 0)::float AS total_out
    FROM stock_items i LEFT JOIN stock_categories c ON c.id = i.category_id LEFT JOIN stock_moves m ON m.item_id = i.id
    GROUP BY i.id, c.name ORDER BY c.name NULLS LAST, i.name, i.color`
  const moves = await sql`SELECT m.id, m.item_id, i.name AS item_name, i.color AS item_color, i.size AS item_size, i.unit, m.kind, m.qty::float AS qty,
      to_char(m.move_date, 'YYYY-MM-DD') AS move_date, m.person, m.note, (m.photo IS NOT NULL) AS has_photo, m.created_at
    FROM stock_moves m JOIN stock_items i ON i.id = m.item_id
    ORDER BY m.move_date DESC, m.id DESC`
  return { categories, items, moves }
}

const text = (value: unknown) => String(value ?? '').trim()
const optionalNumber = (value: unknown) => {
  if (value === '' || value === null || value === undefined) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : NaN
}
const bad = (error: string) => NextResponse.json({ error }, { status: 400 })

function readMove(body: Record<string, unknown>) {
  const qty = Number(body.qty)
  const date = text(body.date)
  const photo = text(body.photo)
  if (!(qty > 0)) return { error: 'Jumlah harus lebih dari 0.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Tanggal tidak valid.' }
  if (!photo.startsWith('data:image/')) return { error: 'Foto bukti wajib dilampirkan.' }
  if (photo.length > MAX_PHOTO_LENGTH) return { error: 'Foto terlalu besar. Coba foto lain.' }
  return { qty, date, photo, person: text(body.person) || null, note: text(body.note) || null }
}

export async function POST(request: Request) {
  try {
    if (!process.env.DATABASE_URL) return NextResponse.json({ error: 'DATABASE_URL belum diset di environment server.' }, { status: 500 })
    const body = await request.json()
    if (body.password !== ADMIN_PASSWORD) return NextResponse.json({ error: 'Password salah.' }, { status: 401 })
    await ensureTables()

    switch (body.action) {
      case 'list':
        break

      case 'addCategory': {
        const name = text(body.name)
        if (!name) return bad('Nama kategori wajib diisi.')
        const [same] = await sql`SELECT id FROM stock_categories WHERE LOWER(name) = LOWER(${name})`
        if (same) return bad('Kategori itu sudah ada.')
        await sql`INSERT INTO stock_categories (name) VALUES (${name})`
        break
      }

      case 'renameCategory': {
        const name = text(body.name)
        if (!name) return bad('Nama kategori wajib diisi.')
        const [same] = await sql`SELECT id FROM stock_categories WHERE LOWER(name) = LOWER(${name}) AND id <> ${Number(body.id)}`
        if (same) return bad('Kategori itu sudah ada.')
        await sql`UPDATE stock_categories SET name = ${name} WHERE id = ${Number(body.id)}`
        break
      }

      case 'deleteCategory': {
        const [used] = await sql`SELECT COUNT(*)::int AS n FROM stock_items WHERE category_id = ${Number(body.id)}`
        if (used.n > 0) return bad('Kategori masih dipakai barang, tidak bisa dihapus.')
        await sql`DELETE FROM stock_categories WHERE id = ${Number(body.id)}`
        break
      }

      case 'photo': {
        const [row] = await sql`SELECT photo FROM stock_moves WHERE id = ${Number(body.id)}`
        return NextResponse.json({ photo: row?.photo ?? null })
      }

      case 'addIn': {
        const move = readMove(body)
        if ('error' in move) return bad(move.error as string)
        let itemId = Number(body.itemId) || 0
        if (!itemId) {
          const item = body.item ?? {}
          const name = text(item.name), categoryId = Number(item.categoryId) || 0, color = text(item.color), unit = text(item.unit) || 'pcs'
          const size = item.size === 'besar' || item.size === 'kecil' ? item.size : ''
          const weight = optionalNumber(item.weight), length = optionalNumber(item.length), width = optionalNumber(item.width), height = optionalNumber(item.height)
          if (!name || !categoryId || !color || !size) return bad('Nama barang, kategori, warna dan ukuran wajib diisi.')
          const [category] = await sql`SELECT id FROM stock_categories WHERE id = ${categoryId}`
          if (!category) return bad('Kategori tidak ditemukan. Buat kategorinya dulu.')
          if ([weight, length, width, height].some((n) => Number.isNaN(n))) return bad('Berat dan dimensi harus berupa angka.')
          const [same] = await sql`SELECT id FROM stock_items WHERE LOWER(name) = LOWER(${name}) AND category_id = ${categoryId} AND LOWER(color) = LOWER(${color}) AND size = ${size}`
          if (same) itemId = Number(same.id)
          else {
            const [created] = await sql`INSERT INTO stock_items (name, category_id, color, size, unit, weight_kg, length_cm, width_cm, height_cm) VALUES (${name}, ${categoryId}, ${color}, ${size}, ${unit}, ${weight}, ${length}, ${width}, ${height}) RETURNING id`
            itemId = Number(created.id)
          }
        } else {
          const [exists] = await sql`SELECT id FROM stock_items WHERE id = ${itemId}`
          if (!exists) return bad('Barang tidak ditemukan.')
        }
        await sql`INSERT INTO stock_moves (item_id, kind, qty, move_date, person, note, photo) VALUES (${itemId}, 'in', ${move.qty}, ${move.date}, ${move.person}, ${move.note}, ${move.photo})`
        break
      }

      case 'addOut': {
        const move = readMove(body)
        if ('error' in move) return bad(move.error as string)
        const itemId = Number(body.itemId)
        if (!itemId) return bad('Pilih barang yang dikeluarkan.')
        if (!move.person) return bad('Isi nama yang mengambil barang.')
        const [row] = await sql`SELECT COALESCE(SUM(CASE WHEN kind = 'in' THEN qty ELSE -qty END), 0)::float AS stock FROM stock_moves WHERE item_id = ${itemId}`
        const stock = Number(row?.stock ?? 0)
        if (move.qty > stock) return bad(`Stok tidak cukup. Sisa stok: ${stock}.`)
        await sql`INSERT INTO stock_moves (item_id, kind, qty, move_date, person, note, photo) VALUES (${itemId}, 'out', ${move.qty}, ${move.date}, ${move.person}, ${move.note}, ${move.photo})`
        break
      }

      case 'deleteMove': {
        await sql`DELETE FROM stock_moves WHERE id = ${Number(body.id)}`
        break
      }

      default:
        return bad('Aksi tidak dikenal.')
    }

    return NextResponse.json(await snapshot())
  } catch (error) {
    console.error('Stock admin failed', error)
    return NextResponse.json({ error: 'Database tidak dapat diakses. Coba lagi.' }, { status: 500 })
  }
}

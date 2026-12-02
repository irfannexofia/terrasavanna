import type { Metadata } from 'next'
import { StockProvider } from './stock-context'

export const metadata: Metadata = { title: 'Stok barang', robots: { index: false, follow: false, noarchive: true } }

export default function StockLayout({ children }: { children: React.ReactNode }) { return <StockProvider>{children}</StockProvider> }

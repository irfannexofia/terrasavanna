import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('Kebijakan Privasi', '/kebijakan-privasi', 'Kebijakan privasi Terra Savanna House of Interior: data apa yang kami kumpulkan, untuk apa, dan bagaimana Anda bisa menghubungi kami.')

const UPDATED = '3 Desember 2026'

export default function PrivacyPage() {
  return <>
    <Header />
    <main className="shell section" style={{ maxWidth: 760 }}>
      <p className="eyebrow">Terra Savanna House of Interior</p>
      <h1>Kebijakan Privasi</h1>
      <p>Terakhir diperbarui: {UPDATED}</p>

      <h2>Siapa kami</h2>
      <p>Terra Savanna House of Interior (&quot;Terra Savanna&quot;, &quot;kami&quot;) adalah studio desain dan pengerjaan interior. Kebijakan ini menjelaskan data pribadi yang kami terima saat Anda menghubungi kami melalui situs terrasavanna.com, formulir iklan di Facebook atau Instagram, maupun WhatsApp.</p>

      <h2>Data yang kami kumpulkan</h2>
      <ul>
        <li>Nama dan nomor WhatsApp atau telepon.</li>
        <li>Informasi proyek yang Anda isi: jenis interior, lokasi proyek, perkiraan luas, perkiraan anggaran, rencana waktu mulai, dan catatan kebutuhan.</li>
        <li>Data teknis umum situs (misalnya halaman yang dikunjungi) melalui alat analitik dan Meta Pixel, untuk mengukur efektivitas iklan.</li>
      </ul>

      <h2>Untuk apa data digunakan</h2>
      <ul>
        <li>Menghubungi Anda kembali untuk konsultasi interior yang Anda minta.</li>
        <li>Menyiapkan penawaran, jadwal survei, dan komunikasi terkait proyek Anda.</li>
        <li>Mengukur dan memperbaiki iklan kami.</li>
      </ul>
      <p>Kami tidak menjual data pribadi Anda kepada siapa pun.</p>

      <h2>Pihak yang dapat mengakses data</h2>
      <p>Data hanya diakses oleh tim Terra Savanna yang menangani konsultasi dan proyek Anda, serta penyedia layanan yang kami gunakan untuk menjalankan situs, iklan, dan komunikasi (misalnya Meta dan penyedia hosting), sebatas yang diperlukan.</p>

      <h2>Penyimpanan</h2>
      <p>Kami menyimpan data selama diperlukan untuk menindaklanjuti permintaan Anda dan menjalankan proyek, lalu menghapusnya bila tidak lagi diperlukan atau bila Anda memintanya.</p>

      <h2>Hak Anda</h2>
      <p>Anda dapat meminta untuk melihat, memperbaiki, atau menghapus data Anda, atau meminta kami berhenti menghubungi Anda, kapan saja.</p>

      <h2>Hubungi kami</h2>
      <p>WhatsApp: <a href="https://wa.me/6285121318760" target="_blank" rel="noreferrer">+62 851-2131-8760</a><br />Instagram: <a href="https://www.instagram.com/terrasavanna" target="_blank" rel="noreferrer">@terrasavanna</a></p>
    </main>
    <Footer />
  </>
}

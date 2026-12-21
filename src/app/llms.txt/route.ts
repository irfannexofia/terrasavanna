import { SITE, SERVICES, HOME_FAQ } from '@/lib/meta'

export const dynamic = 'force-static'

/**
 * /llms.txt — a plain-language summary of the business for AI assistants and
 * answer engines (ChatGPT, Claude, Perplexity, Gemini). See https://llmstxt.org
 */
export function GET() {
  const body = `# ${SITE.name}

> ${SITE.name} (${SITE.legalName}) adalah studio desain interior, design & build, dan custom furniture di BSD City, Tangerang Selatan, Indonesia. Melayani interior apartemen, rumah, kantor, dan ruang komersial di ${SITE.areas.join(', ')}.

## Fakta utama

- Nama: ${SITE.name} (${SITE.legalName})
- Bidang: desain interior, design & build (desain sekaligus pengerjaan), custom furniture
- Alamat studio: ${SITE.address}, BSD City, Banten, Indonesia
- Area layanan: ${SITE.areas.join(', ')}
- WhatsApp / telepon: ${SITE.phone} (${SITE.whatsapp})
- Instagram: ${SITE.instagram}
- Situs: ${SITE.url}
- Konsultasi awal: gratis

## Layanan

${SERVICES.map((s) => `- ${s}`).join('\n')}

## Halaman penting

- [Beranda](${SITE.url}/): layanan, portofolio, tur 3D, showreel, dan FAQ
- [Interior Design & Build](${SITE.url}/interior): pendekatan dan proses kerja empat tahap
- [Tur 3D Sky House BSD](${SITE.url}/tur-3d-sky-house-bsd): model 3D interaktif desain apartemen Sky House BSD beserta 12 render
- [Konsultasi gratis](${SITE.url}/promotion): formulir konsultasi desain interior
- [Kebijakan privasi](${SITE.url}/kebijakan-privasi)

## Tanya jawab

${HOME_FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}

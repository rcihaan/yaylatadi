/* global process */

const SITE =
  (process.env.VITE_SITE_URL || 'https://yaylatadi.vercel.app').replace(/\/$/, '')

function kacis(metin) {
  return String(metin)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export default async function handler(req, res) {
  const sabit = [
    '',
    '/urunler',
    '/kategoriler',
    '/hakkimizda',
    '/iletisim',
    '/aydinlatma',
    '/mesafeli-satis',
    '/on-bilgilendirme',
    '/iade-teslimat',
  ]
  let slugler = []

  try {
    const yanit = await fetch(
      `${process.env.VITE_SUPABASE_URL}/rest/v1/products?is_active=eq.true&select=slug&order=sort_order.asc`,
      {
        headers: {
          apikey: process.env.VITE_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${process.env.VITE_SUPABASE_ANON_KEY}`,
        },
      }
    )
    if (yanit.ok) slugler = (await yanit.json()).map((u) => u.slug)
  } catch {
    // ürünler okunamazsa yalnızca sabit sayfalar listelenir
  }

  const adresler = [...sabit.map((s) => SITE + s), ...slugler.map((s) => `${SITE}/urunler/${s}`)]

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    adresler.map((a) => `  <url><loc>${kacis(a)}</loc></url>`).join('\n') +
    `\n</urlset>\n`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.status(200).send(xml)
}

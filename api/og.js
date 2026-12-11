/* global process */

const SITE =
  (process.env.VITE_SITE_URL || 'https://yaylatadi.com').replace(/\/$/, '')

function kacis(metin) {
  return String(metin ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function kisalt(metin, uzunluk) {
  const t = String(metin ?? '').replace(/\s+/g, ' ').trim()
  return t.length > uzunluk ? t.slice(0, uzunluk - 1).trimEnd() + '…' : t
}

function sayfa({ baslik, aciklama, adres, gorsel, buyukGorsel }) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>${kacis(baslik)}</title>
<meta name="description" content="${kacis(aciklama)}" />
<link rel="canonical" href="${kacis(adres)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="YaylaTadı" />
<meta property="og:locale" content="tr_TR" />
<meta property="og:title" content="${kacis(baslik)}" />
<meta property="og:description" content="${kacis(aciklama)}" />
<meta property="og:url" content="${kacis(adres)}" />
<meta property="og:image" content="${kacis(gorsel)}" />
<meta name="twitter:card" content="${buyukGorsel ? 'summary_large_image' : 'summary'}" />
<meta name="twitter:title" content="${kacis(baslik)}" />
<meta name="twitter:description" content="${kacis(aciklama)}" />
<meta name="twitter:image" content="${kacis(gorsel)}" />
</head>
<body>
<h1>${kacis(baslik)}</h1>
<p>${kacis(aciklama)}</p>
<p><a href="${kacis(adres)}">${kacis(adres)}</a></p>
</body>
</html>`
}

export default async function handler(req, res) {
  const slug = String(req.query.slug || '').toLowerCase()

  const genel = {
    baslik: 'YaylaTadı | Doğal Yaşamın Tadında',
    aciklama: "Fermente sirkeler, doğal yağlar, yöresel lezzetler ve bakım ürünlerini YaylaTadı'nda keşfedin. Doğallık ve lezzet bir arada.",
    adres: `${SITE}/urunler`,
    gorsel: `${SITE}/logo.png`,
    buyukGorsel: false,
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8')

  // Geçersiz adres: genel önizleme dön
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    res.setHeader('Cache-Control', 'public, s-maxage=300')
    return res.status(200).send(sayfa(genel))
  }

  try {
    const adres =
      `${process.env.VITE_SUPABASE_URL}/rest/v1/products` +
      `?slug=eq.${encodeURIComponent(slug)}&is_active=eq.true` +
      `&select=name,slug,short_description,description,image_url,seo_title,seo_description` +
      `&limit=1`

    const yanit = await fetch(adres, {
      headers: {
        apikey: process.env.VITE_SUPABASE_ANON_KEY,
        Authorization: `Bearer ${process.env.VITE_SUPABASE_ANON_KEY}`,
      },
    })

    const liste = yanit.ok ? await yanit.json() : []
    const urun = Array.isArray(liste) ? liste[0] : null

    if (!urun) {
      res.setHeader('Cache-Control', 'public, s-maxage=60')
      return res.status(200).send(sayfa(genel))
    }

    const aciklama = kisalt(
      urun.seo_description ||
        urun.short_description ||
        urun.description ||
        'YaylaTadı doğal ürünler kataloğu.',
      200
    )

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    return res.status(200).send(
      sayfa({
        baslik: urun.seo_title || `${urun.name} | YaylaTadı`,
        aciklama,
        adres: `${SITE}/urunler/${urun.slug}`,
        gorsel: urun.image_url || `${SITE}/logo.png`,
        buyukGorsel: !!urun.image_url,
      })
    )
  } catch {
    res.setHeader('Cache-Control', 'public, s-maxage=30')
    return res.status(200).send(sayfa(genel))
  }
}

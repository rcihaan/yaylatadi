import QRCode from 'qrcode'

// Canlı site adresi (sonunda / varsa temizler)
const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

// Ana sayfa bağlantısı: https://alanadi
export function siteBaglantisi() {
  return SITE_URL
}

// Ürünün kalıcı bağlantısı: https://alanadi/product/urun-slug
export function urunBaglantisi(slug) {
  return `${SITE_URL}/product/${slug}`
}

async function qrUret(adres, boyut) {
  return QRCode.toDataURL(adres, {
    width: boyut,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#000000', light: '#FFFFFF' },
  })
}

function indir(dataUrl, dosyaAdi) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = dosyaAdi
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// Ürün QR'ı (ekranda göstermek için data URL döner)
export function qrOlustur(slug, boyut = 512) {
  return qrUret(urunBaglantisi(slug), boyut)
}

export async function qrIndir(slug, dosyaAdi) {
  indir(await qrUret(urunBaglantisi(slug), 1024), `${dosyaAdi || slug}-qr.png`)
}

// Site (ana sayfa) QR'ı
export function siteQrOlustur(boyut = 512) {
  return qrUret(siteBaglantisi(), boyut)
}

export async function siteQrIndir() {
  indir(await qrUret(siteBaglantisi(), 1600), 'yaylatadi-site-qr.png')
}

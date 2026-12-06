import QRCode from 'qrcode'

// Canlı site adresi (sonunda / varsa temizler)
const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

// Ürünün kalıcı bağlantısı: https://alanadi/product/urun-slug
export function urunBaglantisi(slug) {
  return `${SITE_URL}/product/${slug}`
}

// Ekranda göstermek için (data URL döner, <img src=...> içine konur)
export async function qrOlustur(slug, boyut = 512) {
  return QRCode.toDataURL(urunBaglantisi(slug), {
    width: boyut,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#000000', light: '#FFFFFF' },
  })
}

// PNG olarak indirir
export async function qrIndir(slug, dosyaAdi) {
  const dataUrl = await qrOlustur(slug, 1024)
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = `${dosyaAdi || slug}-qr.png`
  document.body.appendChild(a)
  a.click()
  a.remove()
}

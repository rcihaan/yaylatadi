/* global process */

export const SUPABASE_URL = process.env.VITE_SUPABASE_URL
export const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY
export const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
export const SITE = (process.env.VITE_SITE_URL || 'https://yaylatadi.com').replace(/\/$/, '')

export function kacis(metin) {
  return String(metin ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function bearer(req) {
  const baslik = req.headers.authorization || ''
  return baslik.startsWith('Bearer ') ? baslik.slice(7) : null
}

// İsteği yapanın yönetici olduğunu, kendi oturumuyla doğrular.
// admin_users tablosunda yalnızca kendi satırını görebildiği için servis anahtarı gerekmez.
export async function adminMi(token) {
  if (!token) return false
  try {
    const yanit = await fetch(`${SUPABASE_URL}/rest/v1/admin_users?select=user_id&limit=1`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
    })
    if (!yanit.ok) return false
    const satirlar = await yanit.json()
    return Array.isArray(satirlar) && satirlar.length === 1
  } catch {
    return false
  }
}

export async function eposta({ to, subject, html, text, replyTo }) {
  const anahtar = process.env.RESEND_API_KEY
  const gonderen = process.env.EPOSTA_GONDEREN
  if (!anahtar || !gonderen) {
    throw new Error('E-posta ayarları eksik (RESEND_API_KEY, EPOSTA_GONDEREN).')
  }

  // Birden fazla alıcı: virgülle ayrılmış metin ya da dizi (örn. "a@x.com, b@y.com")
  const alicilar = (Array.isArray(to) ? to : String(to).split(','))
    .map((a) => String(a).trim())
    .filter(Boolean)
  if (alicilar.length === 0) throw new Error('E-posta alıcısı yok.')

  const govde = { from: gonderen, to: alicilar, subject, html, text }
  const yanitAdresi = replyTo || process.env.YANIT_EPOSTA
  if (yanitAdresi) govde.reply_to = yanitAdresi

  const yanit = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${anahtar}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(govde),
  })

  if (!yanit.ok) {
    const detay = await yanit.json().catch(() => ({}))
    throw new Error(detay.message || `E-posta servisi hata verdi (${yanit.status}).`)
  }
}

export function sablon(baslik, icerikHtml) {
  return `<!doctype html>
<html lang="tr"><body style="margin:0;background:#FFF8ED;font-family:Arial,Helvetica,sans-serif;color:#2A2118">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<h1 style="font-family:Georgia,serif;font-size:26px;margin:0 0 18px">${kacis(baslik)}</h1>
${icerikHtml}
<p style="margin-top:28px;font-size:12px;color:#5C5347">YaylaTadı · ${kacis(SITE)}</p>
</div></body></html>`
}

// Yalnızca sunucuda: yönetici yetkisiyle (service_role) Supabase REST çağrısı.
// Bu anahtar tarayıcıya asla gitmez; Vercel'de "Secret" olarak saklanır.
export async function servis(yol, { yontem = 'GET', govde, donus } = {}) {
  if (!SERVICE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY tanımlı değil.')
  const baslik = {
    apikey: SERVICE_KEY,
    'Content-Type': 'application/json',
  }
  // Eski (JWT) service_role anahtarı Bearer ister; yeni sb_secret_ anahtarı yalnızca apikey ile çalışır.
  if (SERVICE_KEY.startsWith('eyJ')) baslik.Authorization = `Bearer ${SERVICE_KEY}`
  if (donus) baslik.Prefer = `return=${donus}`
  const yanit = await fetch(`${SUPABASE_URL}/rest/v1/${yol}`, {
    method: yontem,
    headers: baslik,
    body: govde === undefined ? undefined : JSON.stringify(govde),
  })
  if (!yanit.ok) {
    const detay = await yanit.text().catch(() => '')
    throw new Error(`Veritabanı hatası (${yanit.status}) ${detay.slice(0, 200)}`)
  }
  const metin = await yanit.text()
  return metin ? JSON.parse(metin) : null
}

export function istemciIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  return xff || req.socket?.remoteAddress || '127.0.0.1'
}

import { SUPABASE_URL, ANON_KEY, bearer, adminMi } from './_lib.js'
import { musteriEpostasi, yoneticiEpostasi } from './_siparis-eposta.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ODENMIS = ['paid', 'preparing', 'shipped', 'delivered']

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ hata: 'Yöntem desteklenmiyor.' })

  const token = bearer(req)
  if (!(await adminMi(token))) return res.status(401).json({ hata: 'Yetkisiz.' })

  const { orderId, zorla } = req.body || {}
  if (typeof orderId !== 'string' || !UUID.test(orderId)) {
    return res.status(400).json({ hata: 'Geçersiz sipariş.' })
  }

  try {
    const yanit = await fetch(
      `${SUPABASE_URL}/rest/v1/orders?id=eq.${orderId}&select=*,order_items(product_name,quantity,unit_price,line_total)`,
      { headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` } }
    )
    if (!yanit.ok) return res.status(502).json({ hata: 'Sipariş okunamadı.' })

    const s = (await yanit.json())[0]
    if (!s) return res.status(404).json({ hata: 'Sipariş bulunamadı.' })
    if (!ODENMIS.includes(s.status)) {
      return res.status(409).json({ hata: 'Ödemesi alınmamış sipariş için e-posta gönderilmez.' })
    }
    if (s.confirmation_sent_at && !zorla) return res.status(200).json({ ok: true, atlandi: true })

    // 1) Müşteriye "siparişiniz alındı"
    await musteriEpostasi(s)

    // Müşteri e-postası gitti: tekrar gönderilmesin diye işaretle
    await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${orderId}`, {
      method: 'PATCH',
      headers: {
        apikey: ANON_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ confirmation_sent_at: new Date().toISOString() }),
    }).catch(() => {})

    // 2) Yöneticiye "yeni sipariş"
    const uyari = await yoneticiEpostasi(s)

    return res.status(200).json({ ok: true, uyari })
  } catch (e) {
    return res.status(502).json({ hata: e.message })
  }
}

/* global process */
import { SUPABASE_URL, ANON_KEY, SITE, kacis, bearer, adminMi, eposta, sablon } from './_lib.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ hata: 'Yöntem desteklenmiyor.' })

  const token = bearer(req)
  if (!(await adminMi(token))) return res.status(401).json({ hata: 'Yetkisiz.' })

  const { orderId, takipNo } = req.body || {}
  if (typeof orderId !== 'string' || !UUID.test(orderId)) {
    return res.status(400).json({ hata: 'Geçersiz sipariş.' })
  }
  const takip = typeof takipNo === 'string' ? takipNo.trim().slice(0, 60) : ''

  try {
    const yanit = await fetch(
      `${SUPABASE_URL}/rest/v1/orders?id=eq.${orderId}` +
        `&select=order_no,status,access_token,customer_name,customer_email,order_items(product_name,quantity)`,
      { headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` } }
    )
    if (!yanit.ok) return res.status(502).json({ hata: 'Sipariş okunamadı.' })

    const siparis = (await yanit.json())[0]
    if (!siparis) return res.status(404).json({ hata: 'Sipariş bulunamadı.' })
    if (siparis.status !== 'shipped') {
      return res.status(409).json({ hata: 'Sipariş durumu "Kargoda" değil.' })
    }

    const urunler = (siparis.order_items || [])
      .map((i) => `<li>${kacis(i.product_name)} × ${Number(i.quantity)}</li>`)
      .join('')

    const html = sablon(
      'Siparişiniz kargoya verildi',
      `<p>Merhaba ${kacis(siparis.customer_name)},</p>
       <p><strong>#${Number(siparis.order_no)}</strong> numaralı siparişiniz kargoya verildi.</p>
       <ul>${urunler}</ul>
       ${takip ? `<p><strong>Kargo takip numarası:</strong> ${kacis(takip)}</p>` : ''}
       <p><a href="${kacis(`${SITE}/siparis/${siparis.access_token}`)}">Sipariş sayfasını görüntüle</a></p>
       <p>Teşekkür ederiz.</p>`
    )

    const metin =
      `Merhaba ${siparis.customer_name},\n\n#${siparis.order_no} numaralı siparişiniz kargoya verildi.\n` +
      (takip ? `Kargo takip numarası: ${takip}\n` : '') +
      `\nSipariş sayfası: ${SITE}/siparis/${siparis.access_token}\n\nTeşekkür ederiz.`

    await eposta({
      to: siparis.customer_email,
      subject: `Siparişiniz kargoya verildi (#${siparis.order_no})`,
      html,
      text: metin,
    })

    return res.status(200).json({ ok: true })
  } catch (e) {
    return res.status(502).json({ hata: e.message })
  }
}

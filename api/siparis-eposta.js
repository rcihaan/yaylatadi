/* global process */
import { SUPABASE_URL, ANON_KEY, SITE, kacis, bearer, adminMi, eposta, sablon } from './_lib.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ODENMIS = ['paid', 'preparing', 'shipped', 'delivered']

const tl = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function kalemTablosu(s) {
  const satirlar = (s.order_items || [])
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;border-bottom:1px solid #E9DDC7">${kacis(i.product_name)} × ${Number(i.quantity)}</td>` +
        `<td style="padding:6px 0;border-bottom:1px solid #E9DDC7;text-align:right;white-space:nowrap">${tl(i.line_total)}</td></tr>`
    )
    .join('')
  const kargo = Number(s.shipping_fee) === 0 ? 'Ücretsiz' : tl(s.shipping_fee)
  return (
    `<table style="width:100%;border-collapse:collapse;font-size:14px">${satirlar}` +
    `<tr><td style="padding:6px 0">Kargo</td><td style="padding:6px 0;text-align:right">${kargo}</td></tr>` +
    `<tr><td style="padding:8px 0;font-weight:bold">Toplam (KDV dahil)</td>` +
    `<td style="padding:8px 0;text-align:right;font-weight:bold">${tl(s.total)}</td></tr></table>`
  )
}

function kalemMetni(s) {
  const satirlar = (s.order_items || []).map((i) => `- ${i.product_name} × ${i.quantity}: ${tl(i.line_total)}`)
  const kargo = Number(s.shipping_fee) === 0 ? 'Ücretsiz' : tl(s.shipping_fee)
  return [...satirlar, `Kargo: ${kargo}`, `Toplam (KDV dahil): ${tl(s.total)}`].join('\n')
}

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

    const sayfa = `${SITE}/siparis/${s.access_token}`

    // 1) Müşteriye "siparişiniz alındı"
    await eposta({
      to: s.customer_email,
      subject: `Siparişiniz alındı (#${s.order_no})`,
      html: sablon(
        'Siparişiniz alındı',
        `<p>Merhaba ${kacis(s.customer_name)},</p>
         <p><strong>#${Number(s.order_no)}</strong> numaralı siparişiniz için teşekkür ederiz. Ödemeniz alındı, siparişiniz hazırlanacak.</p>
         ${kalemTablosu(s)}
         <p style="margin-top:18px"><strong>Teslimat adresi</strong><br>
         ${kacis(s.shipping_address)}<br>${kacis(s.shipping_district)} / ${kacis(s.shipping_city)}</p>
         <p><a href="${kacis(sayfa)}">Sipariş sayfasını görüntüle</a></p>
         <p>Siparişiniz kargoya verildiğinde ayrıca bilgilendirileceksiniz.</p>`
      ),
      text:
        `Merhaba ${s.customer_name},\n\n#${s.order_no} numaralı siparişiniz için teşekkür ederiz. Ödemeniz alındı.\n\n` +
        `${kalemMetni(s)}\n\nTeslimat adresi:\n${s.shipping_address}\n${s.shipping_district} / ${s.shipping_city}\n\n` +
        `Sipariş sayfası: ${sayfa}\n\nSiparişiniz kargoya verildiğinde ayrıca bilgilendirileceksiniz.`,
    })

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
    let uyari = null
    const yonetici = process.env.YONETICI_EPOSTA
    if (!yonetici) {
      uyari = 'YONETICI_EPOSTA tanımlı olmadığı için yönetici bildirimi gönderilemedi.'
    } else {
      try {
        await eposta({
          to: yonetici,
          subject: `Yeni sipariş #${s.order_no} (${tl(s.total)})`,
          html: sablon(
            `Yeni sipariş #${Number(s.order_no)}`,
            `<p><strong>${kacis(s.customer_name)}</strong><br>
             ${kacis(s.customer_phone)} · ${kacis(s.customer_email)}</p>
             ${kalemTablosu(s)}
             <p style="margin-top:18px"><strong>Teslimat adresi</strong><br>
             ${kacis(s.shipping_address)}<br>${kacis(s.shipping_district)} / ${kacis(s.shipping_city)}</p>
             ${s.note ? `<p><strong>Müşteri notu:</strong> ${kacis(s.note)}</p>` : ''}
             <p><a href="${kacis(`${SITE}/admin/orders`)}">Siparişi yönetimde aç</a></p>`
          ),
          text:
            `Yeni sipariş #${s.order_no}\n${s.customer_name}\n${s.customer_phone} · ${s.customer_email}\n\n${kalemMetni(s)}\n\n` +
            `Teslimat adresi:\n${s.shipping_address}\n${s.shipping_district} / ${s.shipping_city}\n` +
            (s.note ? `\nMüşteri notu: ${s.note}\n` : '') +
            `\nYönetim: ${SITE}/admin/orders`,
        })
      } catch (e) {
        uyari = 'Müşteriye e-posta gitti ama yönetici bildirimi gönderilemedi: ' + e.message
      }
    }

    return res.status(200).json({ ok: true, uyari })
  } catch (e) {
    return res.status(502).json({ hata: e.message })
  }
}

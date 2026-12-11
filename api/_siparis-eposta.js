/* global process */
import { SITE, kacis, eposta, sablon } from './_lib.js'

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

// Müşteriye "siparişiniz alındı"
export async function musteriEpostasi(s) {
  const sayfa = `${SITE}/siparis/${s.access_token}`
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
}

// Yöneticiye "yeni sipariş". Ayar yoksa uyarı metni döner, hata fırlatmaz.
export async function yoneticiEpostasi(s) {
  const yonetici = process.env.YONETICI_EPOSTA
  if (!yonetici) return 'YONETICI_EPOSTA tanımlı olmadığı için yönetici bildirimi gönderilemedi.'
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
    return null
  } catch (e) {
    return 'Müşteriye e-posta gitti ama yönetici bildirimi gönderilemedi: ' + e.message
  }
}

// Yöneticiye kısa uyarı (ör. tutar uyuşmazlığı, iptal siparişe ödeme)
export async function yoneticiUyarisi(konu, ayrinti) {
  const yonetici = process.env.YONETICI_EPOSTA
  if (!yonetici) return
  try {
    await eposta({
      to: yonetici,
      subject: `Dikkat: ${konu}`,
      html: sablon(konu, `<p>${kacis(ayrinti)}</p><p><a href="${kacis(`${SITE}/admin/orders`)}">Siparişleri aç</a></p>`),
      text: `${konu}\n\n${ayrinti}\n\n${SITE}/admin/orders`,
    })
  } catch {
    // uyarı gönderilemese de ana işlem etkilenmesin
  }
}

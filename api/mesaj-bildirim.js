/* global process */
import { createHash, timingSafeEqual } from 'node:crypto'
import { SITE, kacis, eposta, sablon } from './_lib.js'

// İki metni zamanlama saldırısına karşı güvenli karşılaştırır
function esitMi(a, b) {
  const x = createHash('sha256').update(String(a)).digest()
  const y = createHash('sha256').update(String(b)).digest()
  return timingSafeEqual(x, y)
}

const tek = (d, n) => String(d ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, n)
const EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Supabase "Database Webhook" (contact_messages INSERT) bu adrese POST atar.
// Gizli anahtar başlıkta gelir; eşleşmezse istek reddedilir.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ hata: 'Yöntem desteklenmiyor.' })

  const gizli = process.env.MESAJ_WEBHOOK_SECRET
  const gelen = req.headers['x-webhook-secret']
  if (!gizli || typeof gelen !== 'string' || !esitMi(gelen, gizli)) {
    return res.status(401).json({ hata: 'Yetkisiz.' })
  }

  const kayit = req.body && req.body.type === 'INSERT' && req.body.table === 'contact_messages' ? req.body.record : null
  if (!kayit || typeof kayit.name !== 'string' || typeof kayit.contact !== 'string' || typeof kayit.message !== 'string') {
    return res.status(400).json({ hata: 'Geçersiz veri.' })
  }

  const alici = process.env.YONETICI_EPOSTA
  if (!alici) return res.status(500).json({ hata: 'YONETICI_EPOSTA tanımlı değil.' })

  const ad = tek(kayit.name, 100)
  const iletisim = tek(kayit.contact, 150)
  const mesaj = String(kayit.message).slice(0, 2000)
  const yanitAdresi = EPOSTA.test(iletisim) ? iletisim : undefined

  try {
    await eposta({
      to: alici,
      subject: `Yeni mesaj: ${ad}`,
      replyTo: yanitAdresi,
      html: sablon(
        'Yeni iletişim mesajı',
        `<p><strong>${kacis(ad)}</strong><br>${kacis(iletisim)}</p>
         <p style="white-space:pre-wrap;background:#fff;border:1px solid #E9DDC7;padding:12px">${kacis(mesaj)}</p>
         ${yanitAdresi ? '<p>Bu e-postayı yanıtlarsan cevap doğrudan gönderene gider.</p>' : ''}
         <p><a href="${kacis(`${SITE}/admin/messages`)}">Mesajı yönetimde aç</a></p>`
      ),
      text: `Yeni iletişim mesajı\n\n${ad}\n${iletisim}\n\n${mesaj}\n\nYönetim: ${SITE}/admin/messages`,
    })
    return res.status(200).json({ ok: true })
  } catch (e) {
    return res.status(502).json({ hata: e.message })
  }
}

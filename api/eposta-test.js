/* global process */
import { bearer, adminMi, eposta, sablon } from './_lib.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ hata: 'Yöntem desteklenmiyor.' })
  if (!(await adminMi(bearer(req)))) return res.status(401).json({ hata: 'Yetkisiz.' })

  const alici = process.env.YONETICI_EPOSTA
  if (!alici) return res.status(500).json({ hata: 'YONETICI_EPOSTA tanımlı değil.' })

  try {
    await eposta({
      to: alici,
      subject: 'YaylaTadı test e-postası',
      html: sablon('E-posta ayarları çalışıyor', '<p>Bu bir test e-postasıdır. Sipariş bildirimleri bu şekilde gönderilecek.</p>'),
      text: 'YaylaTadı test e-postası. E-posta ayarları çalışıyor.',
    })
    return res.status(200).json({ ok: true })
  } catch (e) {
    return res.status(502).json({ hata: e.message })
  }
}

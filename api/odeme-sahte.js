import { UUID, sahteIzinli, siparisBulToken, odemeSonucu } from './_odeme.js'

// Yalnızca deneme (preview) ortamında: gerçek ödeme olmadan akışı denemek için.
// ODEME_SAGLAYICI=sahte olsa bile canlı sitede (production) çalışmaz.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ hata: 'Yöntem desteklenmiyor.' })
  if (!sahteIzinli()) return res.status(404).json({ hata: 'Bulunamadı.' })

  const { token, sonuc } = req.body || {}
  if (typeof token !== 'string' || !UUID.test(token) || !['basarili', 'basarisiz'].includes(sonuc)) {
    return res.status(400).json({ hata: 'Geçersiz istek.' })
  }

  try {
    const s = await siparisBulToken(token)
    if (!s || !s.payment_oid || s.payment_provider !== 'sahte') {
      return res.status(409).json({ hata: 'Önce ödemeyi başlatın.' })
    }
    const islem = await odemeSonucu({
      oid: s.payment_oid,
      basarili: sonuc === 'basarili',
      toplamKurus: Math.round(Number(s.total) * 100),
      hataKodu: sonuc === 'basarisiz' ? '0' : null,
      hataMesaji: sonuc === 'basarisiz' ? 'Deneme modunda başarısız ödeme' : null,
    })
    return res.status(200).json(islem)
  } catch (e) {
    console.error('odeme-sahte:', e.message)
    return res.status(502).json({ hata: 'İşlem yapılamadı.' })
  }
}

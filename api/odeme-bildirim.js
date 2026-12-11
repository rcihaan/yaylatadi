/* global process */
import { paytrDogrula, odemeSonucu } from './_odeme.js'

// PayTR bu adrese ödeme sonucunu gönderir. Giriş (oturum) istemez; imza doğrulaması korur.
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  if (req.method !== 'POST') return res.status(405).send('Method not allowed')

  const govde = req.body && typeof req.body === 'object' ? req.body : {}
  const anahtar = process.env.PAYTR_MERCHANT_KEY
  const tuz = process.env.PAYTR_MERCHANT_SALT

  if (!paytrDogrula(govde, anahtar, tuz)) {
    console.error('PayTR bildirimi imza doğrulamasından geçmedi.')
    return res.status(400).send('PAYTR notification failed: bad hash')
  }

  try {
    await odemeSonucu({
      oid: govde.merchant_oid,
      basarili: govde.status === 'success',
      toplamKurus: Number(govde.total_amount),
      hataKodu: govde.failed_reason_code,
      hataMesaji: govde.failed_reason_msg,
    })
  } catch (e) {
    // Hata olursa OK dönmeyiz: PayTR bildirimi daha sonra yeniden dener.
    console.error('odeme-bildirim:', e.message)
    return res.status(500).send('error')
  }

  return res.status(200).send('OK')
}

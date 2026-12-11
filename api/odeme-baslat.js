/* global process, Buffer */
import { createHmac } from 'node:crypto'
import { SITE, istemciIp, servis } from './_lib.js'
import { UUID, saglayici, siparisBulToken } from './_odeme.js'

const GECERLI_DURUMLAR = ['pending_payment', 'payment_failed']
const EN_FAZLA_DENEME = 8
const SIPARIS_OMRU_MS = 3 * 24 * 60 * 60 * 1000

// PayTR e-postada Türkçe karakter kabul etmez
const ASCII = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' }
const asciiEposta = (e) => String(e).replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => ASCII[c]).slice(0, 100)

const rastgele = () => Math.random().toString(36).slice(2, 12).padEnd(10, '0')

function sepetSatirlari(s) {
  const satirlar = (s.order_items || []).map((i) => [
    String(i.product_name).slice(0, 100),
    Number(i.unit_price).toFixed(2),
    Number(i.quantity),
  ])
  if (Number(s.shipping_fee) > 0) satirlar.push(['Kargo', Number(s.shipping_fee).toFixed(2), 1])
  return satirlar
}

async function paytrTokenAl(s, oid, ip) {
  const merchantId = process.env.PAYTR_MERCHANT_ID
  const anahtar = process.env.PAYTR_MERCHANT_KEY
  const tuz = process.env.PAYTR_MERCHANT_SALT
  if (!merchantId || !anahtar || !tuz) throw new Error('PayTR ayarları eksik.')

  const testMode = process.env.PAYTR_TEST_MODE === '0' ? '0' : '1'
  const tutar = String(Math.round(Number(s.total) * 100))
  const sepet = Buffer.from(JSON.stringify(sepetSatirlari(s))).toString('base64')
  const eposta = asciiEposta(s.customer_email)
  const noInstallment = '0'
  const maxInstallment = '0'
  const para = 'TL'

  const imzaMetni =
    merchantId + ip + oid + eposta + tutar + sepet + noInstallment + maxInstallment + para + testMode + tuz
  const paytrToken = createHmac('sha256', anahtar).update(imzaMetni).digest('base64')

  const form = new URLSearchParams({
    merchant_id: merchantId,
    user_ip: ip,
    merchant_oid: oid,
    email: eposta,
    payment_amount: tutar,
    paytr_token: paytrToken,
    user_basket: sepet,
    debug_on: testMode === '1' ? '1' : '0',
    no_installment: noInstallment,
    max_installment: maxInstallment,
    user_name: String(s.customer_name).slice(0, 60),
    user_address: `${s.shipping_address}, ${s.shipping_district}/${s.shipping_city}`.slice(0, 400),
    user_phone: String(s.customer_phone).slice(0, 20),
    merchant_ok_url: `${SITE}/siparis/${s.access_token}?odeme=ok`,
    merchant_fail_url: `${SITE}/siparis/${s.access_token}?odeme=hata`,
    timeout_limit: '30',
    currency: para,
    test_mode: testMode,
    lang: 'tr',
  })

  const yanit = await fetch('https://www.paytr.com/odeme/api/get-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  })
  const veri = await yanit.json().catch(() => ({}))
  if (veri.status !== 'success' || !veri.token) {
    console.error('PayTR token alınamadı:', veri.reason || yanit.status)
    throw new Error('PayTR ödeme oturumu açılamadı.')
  }
  return veri.token
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ hata: 'Yöntem desteklenmiyor.' })

  const mod = saglayici()
  if (mod === 'kapali') return res.status(503).json({ hata: 'Ödeme şu an etkin değil.' })
  if (mod === 'sahte' && process.env.VERCEL_ENV === 'production') {
    return res.status(503).json({ hata: 'Ödeme şu an etkin değil.' })
  }

  const token = req.body?.token
  if (typeof token !== 'string' || !UUID.test(token)) return res.status(400).json({ hata: 'Geçersiz sipariş.' })

  try {
    const ayar = (await servis('site_settings?id=eq.1&select=shop_enabled'))?.[0]
    if (!ayar?.shop_enabled) return res.status(403).json({ hata: 'Online satış şu an kapalı.' })

    const s = await siparisBulToken(token)
    if (!s) return res.status(404).json({ hata: 'Sipariş bulunamadı.' })
    if (!GECERLI_DURUMLAR.includes(s.status)) {
      return res.status(409).json({ hata: 'Bu sipariş için ödeme alınamaz.', durum: s.status })
    }
    if (Date.now() - new Date(s.created_at).getTime() > SIPARIS_OMRU_MS) {
      return res.status(410).json({ hata: 'Siparişin ödeme süresi dolmuş. Lütfen yeni sipariş oluşturun.' })
    }
    if ((s.payment_attempts || 0) >= EN_FAZLA_DENEME) {
      return res.status(429).json({ hata: 'Çok fazla ödeme denemesi yapıldı. Lütfen yeni sipariş oluşturun.' })
    }

    // Her denemeye yeni, benzersiz ödeme referansı (yalnızca harf ve rakam, en fazla 64 karakter)
    const oid = `YT${s.order_no}x${rastgele()}`
    await servis(`orders?id=eq.${s.id}`, {
      yontem: 'PATCH',
      govde: {
        payment_oid: oid,
        payment_provider: mod,
        payment_started_at: new Date().toISOString(),
        payment_attempts: (s.payment_attempts || 0) + 1,
      },
      donus: 'minimal',
    })

    if (mod === 'sahte') return res.status(200).json({ mod: 'sahte', tutar: Number(s.total) })

    const paytrToken = await paytrTokenAl(s, oid, istemciIp(req))
    return res.status(200).json({
      mod: 'paytr',
      iframeUrl: `https://www.paytr.com/odeme/guvenli/${paytrToken}`,
    })
  } catch (e) {
    console.error('odeme-baslat:', e.message)
    return res.status(502).json({ hata: 'Ödeme başlatılamadı. Lütfen biraz sonra tekrar deneyin.' })
  }
}

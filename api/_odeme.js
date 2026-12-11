/* global process, Buffer */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { servis } from './_lib.js'
import { musteriEpostasi, yoneticiEpostasi, yoneticiUyarisi } from './_siparis-eposta.js'

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// 'kapali' (varsayılan) | 'sahte' (yalnızca deneme) | 'paytr'
export function saglayici() {
  const s = String(process.env.ODEME_SAGLAYICI || 'kapali').toLowerCase()
  return ['sahte', 'paytr'].includes(s) ? s : 'kapali'
}

// Sahte ödeme canlı sitede (production) asla çalışmaz, ayar yanlışlıkla girilse bile.
export function sahteIzinli() {
  return saglayici() === 'sahte' && process.env.VERCEL_ENV !== 'production'
}

// PayTR bildirim imzası: Base64( HMAC-SHA256( merchant_oid + salt + status + total_amount, merchant_key ) )
export function paytrImza(oid, status, toplam, anahtar, tuz) {
  return createHmac('sha256', anahtar).update(`${oid}${tuz}${status}${toplam}`).digest('base64')
}

export function paytrDogrula(govde, anahtar, tuz) {
  if (!anahtar || !tuz || !govde) return false
  const { merchant_oid: oid, status, total_amount: toplam, hash } = govde
  if (![oid, status, toplam, hash].every((v) => typeof v === 'string' && v.length > 0)) return false
  const beklenen = Buffer.from(paytrImza(oid, status, toplam, anahtar, tuz))
  const gelen = Buffer.from(hash)
  return beklenen.length === gelen.length && timingSafeEqual(beklenen, gelen)
}

const SIPARIS_ALANLARI = '*,order_items(product_name,quantity,unit_price,line_total)'

export async function siparisBulToken(token) {
  const s = await servis(`orders?access_token=eq.${token}&select=${SIPARIS_ALANLARI}`)
  return s?.[0] ?? null
}

export async function siparisBulOid(oid) {
  const s = await servis(`orders?payment_oid=eq.${encodeURIComponent(oid)}&select=${SIPARIS_ALANLARI}`)
  return s?.[0] ?? null
}

// Ödeme sonucunu işler. Aynı bildirim birden çok kez gelebilir: yalnızca ilki işlem yapar.
// donus.islem: 'odendi' | 'basarisiz' | 'zaten' | 'tutar-uyusmuyor' | 'iptal-edilmisti' | 'bulunamadi'
export async function odemeSonucu({ oid, basarili, toplamKurus, hataKodu, hataMesaji }) {
  const s = await siparisBulOid(oid)
  if (!s) return { islem: 'bulunamadi' }

  if (!basarili) {
    // Yalnızca bekleyen sipariş "başarısız" olur; ödenmiş siparişe dokunulmaz.
    await servis(`orders?id=eq.${s.id}&status=eq.pending_payment`, {
      yontem: 'PATCH',
      govde: {
        status: 'payment_failed',
        payment_failed_code: hataKodu ? String(hataKodu).slice(0, 20) : null,
        payment_failed_msg: hataMesaji ? String(hataMesaji).slice(0, 300) : null,
      },
      donus: 'minimal',
    })
    return { islem: 'basarisiz' }
  }

  if (s.status === 'cancelled') {
    await yoneticiUyarisi(
      `İptal edilmiş siparişe ödeme geldi (#${s.order_no})`,
      `#${s.order_no} numaralı sipariş iptal edilmişti ama ödeme alındı. Tutarı kontrol edip iade ya da siparişi yeniden açma kararını siz verin.`
    )
    return { islem: 'iptal-edilmisti' }
  }

  const beklenen = Math.round(Number(s.total) * 100)
  if (!Number.isFinite(toplamKurus) || toplamKurus < beklenen) {
    await yoneticiUyarisi(
      `Ödeme tutarı uyuşmuyor (#${s.order_no})`,
      `#${s.order_no} için beklenen tutar ${beklenen} kuruş, gelen tutar ${toplamKurus}. Sipariş "ödendi" yapılmadı. Ödeme panelini kontrol edin.`
    )
    return { islem: 'tutar-uyusmuyor' }
  }

  // Koşullu güncelleme: yalnızca henüz ödenmemiş siparişi "ödendi" yapar.
  // İkinci (tekrar eden) bildirimde satır dönmez, e-posta yeniden gönderilmez.
  const guncellenen = await servis(
    `orders?id=eq.${s.id}&payment_oid=eq.${encodeURIComponent(oid)}&status=in.(pending_payment,payment_failed)`,
    {
      yontem: 'PATCH',
      govde: {
        status: 'paid',
        paid_at: new Date().toISOString(),
        payment_amount_kurus: toplamKurus,
        payment_failed_code: null,
        payment_failed_msg: null,
      },
      donus: 'representation',
    }
  )
  if (!guncellenen?.length) return { islem: 'zaten' }

  // E-postalar: hata olursa ödeme yine de kayıtlı kalır, yönetimden "tekrar gönder" ile yollanır.
  try {
    await musteriEpostasi(s)
    await servis(`orders?id=eq.${s.id}`, {
      yontem: 'PATCH',
      govde: { confirmation_sent_at: new Date().toISOString() },
      donus: 'minimal',
    })
    await yoneticiEpostasi(s)
  } catch (e) {
    console.error('Sipariş e-postası gönderilemedi:', e.message)
  }
  return { islem: 'odendi' }
}

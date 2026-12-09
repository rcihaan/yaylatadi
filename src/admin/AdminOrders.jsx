import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mailLink, telLink } from '../utils/iletisim'
import { yoneticiApi } from '../utils/yoneticiApi'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './AdminMessages.css'
import './AdminOrders.css'

const DURUMLAR = {
  pending_payment: 'Ödeme bekleniyor',
  payment_failed: 'Ödeme başarısız',
  paid: 'Ödendi',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim edildi',
  cancelled: 'İptal',
}

const SILINEBILIR = ['pending_payment', 'payment_failed', 'cancelled']

const tl = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function AdminOrders() {
  const [siparisler, setSiparisler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [filtre, setFiltre] = useState('hepsi')
  const [onay, setOnay] = useState(null) // { tur: 'durum' | 'sil', siparis, yeni }
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildir = (mesaj, tur = 'basari') => setBildirim({ mesaj, tur })
  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  useEffect(() => {
    let iptal = false
    supabase
      .from('orders')
      .select(
        '*, order_items(id, product_name, unit_price, quantity, line_total)'
      )
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (iptal) return
        if (error) setHata(error.message)
        else setSiparisler(data)
        setYukleniyor(false)
      })
    return () => {
      iptal = true
    }
  }, [])

  const durumUygula = async (siparis, yeni) => {
    const veri = { status: yeni }
    if (yeni === 'paid' && !siparis.paid_at) veri.paid_at = new Date().toISOString()

    const { data, error } = await supabase
      .from('orders')
      .update(veri)
      .eq('id', siparis.id)
      .select('id, status, paid_at')
      .maybeSingle()

    if (error || !data) {
      return bildir('Durum değiştirilemedi: ' + (error ? error.message : 'yetki yok.'), 'hata')
    }

    setSiparisler((liste) =>
      liste.map((s) => (s.id === siparis.id ? { ...s, status: data.status, paid_at: data.paid_at } : s))
    )
    bildir('Durum güncellendi ✓')
  }

  const durumSec = (siparis, yeni) => {
    if (yeni === siparis.status) return
    if (yeni === 'paid' || yeni === 'cancelled') setOnay({ tur: 'durum', siparis, yeni })
    else durumUygula(siparis, yeni)
  }

  const silOnayli = async () => {
    const s = onay.siparis
    setOnay(null)

    const { error } = await supabase.from('orders').delete().eq('id', s.id)
    if (error) return bildir('Silinemedi: ' + error.message, 'hata')

    setSiparisler((liste) => liste.filter((x) => x.id !== s.id))
    bildir('Sipariş silindi ✓')
  }

  const onayla = () => {
    const o = onay
    if (o.tur === 'sil') return silOnayli()
    setOnay(null)
    durumUygula(o.siparis, o.yeni)
  }
  const kargoEpostasi = async (s) => {
    const takip = window.prompt('Kargo takip numarası (boş bırakabilirsin):', '')
    if (takip === null) return
    try {
      await yoneticiApi('/api/kargo-bildirim', { orderId: s.id, takipNo: takip.trim() })
      bildir('Kargo e-postası gönderildi ✓')
    } catch (e) {
      bildir('E-posta gönderilemedi: ' + e.message, 'hata')
    }
  }
  const sayi = (durum) => siparisler.filter((s) => s.status === durum).length
  const gorunen = siparisler.filter((s) => filtre === 'hepsi' || s.status === filtre)

  const onayMesaji = () => {
    if (onay.tur === 'sil') {
      return `#${onay.siparis.order_no} numaralı sipariş kalıcı olarak silinecek. Bu işlem geri alınamaz.`
    }
    if (onay.yeni === 'paid') {
      return `#${onay.siparis.order_no} numaralı siparişi "Ödendi" olarak işaretlemek üzeresin. Ödemeyi iyzico panelinden doğruladıysan devam et, doğrulamadıysan işaretleme.`
    }
    return `#${onay.siparis.order_no} numaralı sipariş "İptal" olarak işaretlenecek.`
  }

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Siparişler</h1>
      </div>

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <div className="mesaj-araclar">
        <button
          className={`filtre-btn ${filtre === 'hepsi' ? 'secili' : ''}`}
          onClick={() => setFiltre('hepsi')}
        >
          Tümü ({siparisler.length})
        </button>
        {Object.entries(DURUMLAR).map(([anahtar, ad]) => (
          <button
            key={anahtar}
            className={`filtre-btn ${filtre === anahtar ? 'secili' : ''}`}
            onClick={() => setFiltre(anahtar)}
          >
            {ad} ({sayi(anahtar)})
          </button>
        ))}
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && !hata && siparisler.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz sipariş yok. Siparişler burada listelenir.</p>
        </div>
      )}
      {!yukleniyor && siparisler.length > 0 && gorunen.length === 0 && <p>Bu durumda sipariş yok.</p>}

      <div className="mesaj-liste">
        {gorunen.map((s) => {
          const tel = telLink(s.customer_phone)
          const mail = mailLink(s.customer_email)
          return (
            <article key={s.id} className={`mesaj siparis ${s.status === 'paid' ? 'okunmamis' : ''}`}>
              <div className="mesaj-ust">
                <div>
                  <strong>Sipariş #{s.order_no}</strong>
                  {s.status === 'paid' && <span className="etiket">Hazırlanmayı bekliyor</span>}
                </div>
                <small>
                  {new Date(s.created_at).toLocaleString('tr-TR', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </small>
              </div>

              <div className="siparis-bilgi">
                <div>
                  <h4>Müşteri</h4>
                  <p>{s.customer_name}</p>
                  <p>{tel ? <a href={tel}>{s.customer_phone}</a> : s.customer_phone}</p>
                  <p>{mail ? <a href={mail}>{s.customer_email}</a> : s.customer_email}</p>
                </div>
                <div>
                  <h4>Teslimat adresi</h4>
                  <p>{s.shipping_address}</p>
                  <p>
                    {s.shipping_district} / {s.shipping_city}
                  </p>
                </div>
              </div>

              {s.note && (
                <p className="siparis-not">
                  <strong>Müşteri notu:</strong> {s.note}
                </p>
              )}

              <ul className="siparis-kalemler">
                {(s.order_items || []).map((i) => (
                  <li key={i.id}>
                    <span>
                      {i.product_name} × {i.quantity}
                    </span>
                    <span>{tl(i.line_total)}</span>
                  </li>
                ))}
                <li>
                  <span>Kargo</span>
                  <span>{Number(s.shipping_fee) === 0 ? 'Ücretsiz' : tl(s.shipping_fee)}</span>
                </li>
                <li className="siparis-toplam">
                  <span>Toplam (KDV dahil)</span>
                  <span>{tl(s.total)}</span>
                </li>
              </ul>

              <div className="siparis-islem">
                <label>
                  Durum
                  <select value={s.status} onChange={(e) => durumSec(s, e.target.value)}>
                    {Object.entries(DURUMLAR).map(([anahtar, ad]) => (
                      <option key={anahtar} value={anahtar}>
                        {ad}
                      </option>
                    ))}
                  </select>
                </label>

                {s.status === 'shipped' && (
                  <div className="islemler">
                    <button onClick={() => kargoEpostasi(s)}>Kargo e-postası gönder</button>
                  </div>
                )}

                {SILINEBILIR.includes(s.status) && (
                  <div className="islemler">
                    <button className="tehlike" onClick={() => setOnay({ tur: 'sil', siparis: s })}>
                      Sil
                    </button>
                  </div>
                )}
              </div>

              {s.paid_at && (
                <small className="siparis-odeme">
                  Ödeme zamanı:{' '}
                  {new Date(s.paid_at).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}
                </small>
              )}
            </article>
          )
        })}
      </div>

      {onay && (
        <ConfirmDialog
          baslik={onay.tur === 'sil' ? 'Siparişi sil' : 'Durumu değiştir'}
          mesaj={onayMesaji()}
          onayMetni={onay.tur === 'sil' ? 'Evet, sil' : 'Evet, değiştir'}
          tehlike={onay.tur === 'sil' || onay.yeni === 'cancelled'}
          onOnay={onayla}
          onIptal={() => setOnay(null)}
        />
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminOrders

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mailLink, telLink } from '../utils/iletisim'
import { yoneticiApi } from '../utils/yoneticiApi'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './OrderAdmin.css'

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

const tarih = (t) =>
  new Date(t).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })

function AdminOrders() {
  const [siparisler, setSiparisler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [filtre, setFiltre] = useState('hepsi')
  const [arama, setArama] = useState('')
  const [acik, setAcik] = useState({})
  const [onay, setOnay] = useState(null) // { tur: 'durum' | 'sil', siparis, yeni }
  const [kargoDialog, setKargoDialog] = useState(null) // { siparis, takip, gonderiliyor }
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildir = (mesaj, tur = 'basari') => setBildirim({ mesaj, tur })
  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  useEffect(() => {
    let iptal = false
    supabase
      .from('orders')
      .select('*, order_items(id, product_name, unit_price, quantity, line_total)')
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

  // Kargo penceresi Esc ile kapanır
  const kargoAcik = kargoDialog !== null
  useEffect(() => {
    if (!kargoAcik) return
    const tus = (e) => {
      if (e.key === 'Escape') setKargoDialog(null)
    }
    window.addEventListener('keydown', tus)
    return () => window.removeEventListener('keydown', tus)
  }, [kargoAcik])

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

    // İlk kez "Ödendi" yapılınca müşteriye ve yöneticiye e-posta gider
    if (yeni === 'paid' && !siparis.confirmation_sent_at) siparisEpostasi(siparis, false)
  }

  const siparisEpostasi = async (siparis, zorla) => {
    try {
      const sonuc = await yoneticiApi('/api/siparis-eposta', { orderId: siparis.id, zorla })
      if (sonuc.atlandi) return bildir('Bu sipariş için e-posta daha önce gönderilmiş.')
      setSiparisler((liste) =>
        liste.map((x) =>
          x.id === siparis.id ? { ...x, confirmation_sent_at: new Date().toISOString() } : x
        )
      )
      bildir(sonuc.uyari ? sonuc.uyari : 'Sipariş e-postaları gönderildi ✓', sonuc.uyari ? 'hata' : 'basari')
    } catch (e) {
      bildir('Sipariş e-postası gönderilemedi: ' + e.message, 'hata')
    }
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

  const kargoGonder = async () => {
    const d = kargoDialog
    setKargoDialog({ ...d, gonderiliyor: true })
    try {
      await yoneticiApi('/api/kargo-bildirim', { orderId: d.siparis.id, takipNo: d.takip.trim() })
      setKargoDialog(null)
      bildir('Kargo e-postası gönderildi ✓')
    } catch (e) {
      setKargoDialog(null)
      bildir('E-posta gönderilemedi: ' + e.message, 'hata')
    }
  }

  const sayi = (durum) => siparisler.filter((s) => s.status === durum).length

  const a = arama.trim().toLocaleLowerCase('tr-TR').replace(/^#/, '')
  const gorunen = siparisler.filter((s) => {
    if (filtre !== 'hepsi' && s.status !== filtre) return false
    if (!a) return true
    return (
      String(s.order_no).includes(a) ||
      s.customer_name.toLocaleLowerCase('tr-TR').includes(a) ||
      s.customer_email.toLocaleLowerCase('tr-TR').includes(a) ||
      s.customer_phone.replace(/\s/g, '').includes(a.replace(/\s/g, ''))
    )
  })

  const onayMesaji = () => {
    if (onay.tur === 'sil') {
      return `#${onay.siparis.order_no} numaralı sipariş kalıcı olarak silinecek. Bu işlem geri alınamaz.`
    }
    if (onay.yeni === 'paid') {
      return `#${onay.siparis.order_no} numaralı siparişi "Ödendi" olarak işaretlemek üzeresin. Ödemeyi ödeme sağlayıcının panelinden doğruladıysan devam et, doğrulamadıysan işaretleme.`
    }
    return `#${onay.siparis.order_no} numaralı sipariş "İptal" olarak işaretlenecek.`
  }

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Siparişler</h1>
      </div>

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <div className="o-araclar">
        <input
          className="arama"
          placeholder="Sipariş no, ad, e-posta veya telefon ara..."
          value={arama}
          onChange={(e) => setArama(e.target.value)}
        />

        <div className="o-filtre">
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
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && !hata && siparisler.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz sipariş yok. Siparişler burada listelenir.</p>
        </div>
      )}
      {!yukleniyor && siparisler.length > 0 && gorunen.length === 0 && <p>Filtrelere uygun sipariş yok.</p>}

      {gorunen.length > 0 && (
        <ul className="o-liste">
          {gorunen.map((s) => {
            const tel = telLink(s.customer_phone)
            const mail = mailLink(s.customer_email)
            const kalemler = s.order_items || []
            const ozet =
              kalemler
                .slice(0, 2)
                .map((i) => `${i.product_name} × ${i.quantity}`)
                .join(', ') + (kalemler.length > 2 ? ` +${kalemler.length - 2} ürün` : '')
            const acikMi = !!acik[s.id]

            return (
              <li key={s.id} className={`o-kart ${s.status === 'paid' ? 'dikkat' : ''}`}>
                <button
                  type="button"
                  className="o-baslik"
                  onClick={() => setAcik((o) => ({ ...o, [s.id]: !o[s.id] }))}
                  aria-expanded={acikMi}
                >
                  <span className="o-sol">
                    <strong>#{s.order_no}</strong> · {s.customer_name}
                    <small>{tarih(s.created_at)}</small>
                  </span>
                  <span className="o-sag">
                    <strong>{tl(s.total)}</strong>
                    <span className={`o-durum ${s.status}`}>{DURUMLAR[s.status] ?? s.status}</span>
                  </span>
                  <span className="o-ozet">{ozet || 'Ürün yok'}</span>
                </button>

                {acikMi && (
                  <div className="o-detay">
                    <div className="o-iki">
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
                      <p className="o-not">
                        <strong>Müşteri notu:</strong> {s.note}
                      </p>
                    )}

                    <ul className="o-kalemler">
                      {kalemler.map((i) => (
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
                      <li className="o-toplam">
                        <span>Toplam (KDV dahil)</span>
                        <span>{tl(s.total)}</span>
                      </li>
                    </ul>

                    <div className="o-islem">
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

                      <div className="islemler">
                        {['paid', 'preparing', 'shipped', 'delivered'].includes(s.status) && (
                          <button onClick={() => siparisEpostasi(s, !!s.confirmation_sent_at)}>
                            {s.confirmation_sent_at ? 'Sipariş e-postasını tekrar gönder' : 'Sipariş e-postası gönder'}
                          </button>
                        )}
                        {s.status === 'shipped' && (
                          <button onClick={() => setKargoDialog({ siparis: s, takip: '', gonderiliyor: false })}>
                            Kargo e-postası gönder
                          </button>
                        )}
                        {SILINEBILIR.includes(s.status) && (
                          <button className="tehlike" onClick={() => setOnay({ tur: 'sil', siparis: s })}>
                            Sil
                          </button>
                        )}
                      </div>
                    </div>

                    {s.paid_at && <small className="o-odeme">Ödeme zamanı: {tarih(s.paid_at)}</small>}
                    {s.payment_provider && (
                      <small className="o-odeme">
                        Ödeme yolu: {s.payment_provider === 'paytr' ? 'PayTR' : 'Deneme (sahte)'} · Deneme sayısı:{' '}
                        {s.payment_attempts}
                      </small>
                    )}
                    {s.status === 'payment_failed' && s.payment_failed_msg && (
                      <small className="o-odeme">Başarısızlık nedeni: {s.payment_failed_msg}</small>
                    )}
                    {s.confirmation_sent_at && (
                      <small className="o-odeme">Sipariş e-postası: {tarih(s.confirmation_sent_at)}</small>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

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

      {kargoDialog && (
        <div className="modal-arka" onClick={() => setKargoDialog(null)} role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Kargo e-postası"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Kargo e-postası gönder</h3>
            <p>
              #{kargoDialog.siparis.order_no} numaralı siparişin müşterisine ({kargoDialog.siparis.customer_email})
              kargoya verildi bildirimi gönderilecek.
            </p>

            <label className="o-takip">
              Kargo takip numarası (isteğe bağlı)
              <input
                value={kargoDialog.takip}
                onChange={(e) => setKargoDialog({ ...kargoDialog, takip: e.target.value })}
                maxLength={60}
                autoFocus
              />
            </label>

            <div className="modal-butonlar">
              <button
                className="btn btn-ikinci"
                onClick={() => setKargoDialog(null)}
                disabled={kargoDialog.gonderiliyor}
              >
                Vazgeç
              </button>
              <button className="btn btn-ana" onClick={kargoGonder} disabled={kargoDialog.gonderiliyor}>
                {kargoDialog.gonderiliyor ? 'Gönderiliyor...' : 'E-postayı gönder'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminOrders

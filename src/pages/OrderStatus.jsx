import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import OdemeKutusu from '../components/OdemeKutusu'
import './About.css'
import './Cart.css'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const DURUMLAR = {
  pending_payment: 'Ödeme bekleniyor',
  payment_failed: 'Ödeme başarısız',
  paid: 'Ödeme alındı',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoya verildi',
  delivered: 'Teslim edildi',
  cancelled: 'İptal edildi',
}

const tl = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function OrderStatus() {
  useSayfaBasligi('Sipariş | YaylaTadı', 'Sipariş durumu.')

  const { token } = useParams()
  const gecerli = UUID.test(token || '')
  const [siparis, setSiparis] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(gecerli)
  const [hata, setHata] = useState('')

  const [params] = useSearchParams()
  const odemeParam = params.get('odeme')
  const [beklemeSayisi, setBeklemeSayisi] = useState(0)

  // PayTR ödeme sayfası iframe içinde bu adrese yönlendirirse, sayfayı tam ekrana taşır
  useEffect(() => {
    try {
      if (window.top !== window.self) window.top.location.href = window.location.href
    } catch {
      /* çerçeve dışına çıkılamadı */
    }
  }, [])

  const yukle = useCallback(async () => {
    const { data, error } = await supabase.rpc('get_order_public', { p_token: token })
    if (error) setHata('Sipariş yüklenemedi.')
    else {
      setHata('')
      setSiparis(data)
    }
    setYukleniyor(false)
  }, [token])

  useEffect(() => {
    if (!gecerli) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    yukle()
  }, [gecerli, yukle])

  // Ödeme dönüşünden sonra bildirim gelene kadar durumu kısa aralıklarla kontrol et (en fazla ~2 dk)
  const bekliyor = odemeParam === 'ok' && siparis?.status === 'pending_payment'
  useEffect(() => {
    if (!bekliyor || beklemeSayisi >= 40) return
    const t = setTimeout(() => {
      setBeklemeSayisi((n) => n + 1)
      yukle()
    }, 3000)
    return () => clearTimeout(t)
  }, [bekliyor, beklemeSayisi, yukle])

  if (yukleniyor) {
    return (
      <section className="bolum">
        <p>Yükleniyor...</p>
      </section>
    )
  }

  if (!gecerli || hata || !siparis) {
    return (
      <section className="bolum" style={{ textAlign: 'center' }}>
        <h2>Sipariş bulunamadı</h2>
        <p style={{ color: 'var(--renk-yazi-soluk)', margin: '12px 0 24px' }}>
          {hata || 'Bağlantı hatalı olabilir.'}
        </p>
        <Link to="/urunler" className="btn btn-ana">Kataloğa git</Link>
      </section>
    )
  }

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">Sipariş</span>
          <h1>Sipariş No: {siparis.order_no}</h1>
        </div>
      </header>

      <section className="bolum">
        <div className="sepet-ozet" style={{ maxWidth: '640px', margin: '0 auto', position: 'static' }}>
          <h2>{DURUMLAR[siparis.status] ?? siparis.status}</h2>

          {bekliyor && (
            <p className="sepet-ipucu" role="status">
              {beklemeSayisi < 40
                ? 'Ödemeniz kontrol ediliyor, lütfen bu sayfayı kapatmayın...'
                : 'Ödemeniz henüz onaylanmadı. Birkaç dakika sonra bu sayfayı yenileyin; ödeme yaptıysanız e-posta ile bilgilendirileceksiniz.'}
            </p>
          )}
          {odemeParam === 'hata' && siparis.status !== 'paid' && (
            <p className="sepet-ipucu" role="alert">
              Ödeme tamamlanamadı. Dilerseniz aşağıdan tekrar deneyebilirsiniz.
            </p>
          )}
          {siparis.status === 'paid' && (
            <p className="sepet-ipucu" role="status">
              Ödemeniz alındı, teşekkür ederiz. Sipariş onayı e-posta adresinize gönderilir.
            </p>
          )}
          {!bekliyor && ['pending_payment', 'payment_failed'].includes(siparis.status) && (
            <OdemeKutusu token={token} otomatik={odemeParam === 'basla'} sonuclandi={yukle} />
          )}

          <ul className="odeme-liste" style={{ listStyle: 'none', marginTop: '14px' }}>
            {siparis.items.map((i) => (
              <li
                key={i.name}
                style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '8px 0' }}
              >
                <span>
                  {i.name} × {i.qty}
                </span>
                <span>{tl(i.line_total)}</span>
              </li>
            ))}
          </ul>

          <dl>
            <div>
              <dt>Ürünler</dt>
              <dd>{tl(siparis.subtotal)}</dd>
            </div>
            <div>
              <dt>Kargo</dt>
              <dd>{Number(siparis.shipping_fee) === 0 ? 'Ücretsiz' : tl(siparis.shipping_fee)}</dd>
            </div>
            <div className="sepet-genel">
              <dt>Toplam (KDV dahil)</dt>
              <dd>{tl(siparis.total)}</dd>
            </div>
          </dl>

          <small>Bu sayfanın adresini saklayın, siparişinizin durumuna buradan ulaşabilirsiniz.</small>
        </div>
      </section>
    </>
  )
}

export default OrderStatus
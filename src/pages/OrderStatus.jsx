import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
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

  useEffect(() => {
    if (!gecerli) return
    let iptal = false
    supabase.rpc('get_order_public', { p_token: token }).then(({ data, error }) => {
      if (iptal) return
      if (error) setHata('Sipariş yüklenemedi.')
      else setSiparis(data)
      setYukleniyor(false)
    })
    return () => {
      iptal = true
    }
  }, [token, gecerli])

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

          {siparis.status === 'pending_payment' && (
            <p className="sepet-ipucu">
              Siparişiniz oluşturuldu. Ödeme adımı henüz etkin değil, bu sayfa şu an yalnızca
              sipariş özetini gösterir.
            </p>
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
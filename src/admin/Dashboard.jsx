import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './Dashboard.css'

const DURUMLAR = {
  pending_payment: 'Ödeme bekleniyor',
  payment_failed: 'Ödeme başarısız',
  paid: 'Ödendi',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim edildi',
  cancelled: 'İptal',
}

const tl = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

const tarih = (t) =>
  new Date(t).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })

// Sayım yapar; tablo yoksa ya da hata olursa null döner (panel yine açılır)
function sayi(tablo, filtre) {
  let sorgu = supabase.from(tablo).select('*', { count: 'exact', head: true })
  if (filtre) sorgu = filtre(sorgu)
  return sorgu.then(({ count, error }) => (error ? null : count))
}

function Dashboard() {
  const [v, setV] = useState(null)

  useEffect(() => {
    let iptal = false

    Promise.all([
      sayi('products'),
      sayi('products', (q) => q.eq('is_active', true)),
      sayi('categories'),
      sayi('orders', (q) => q.eq('status', 'paid')),
      sayi('contact_messages', (q) => q.eq('is_read', false)),
      sayi('products', (q) => q.eq('is_sellable', true).eq('in_stock', false)),
      supabase.from('site_settings').select('shop_enabled').eq('id', 1).maybeSingle(),
      supabase
        .from('orders')
        .select('id, order_no, customer_name, total, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('contact_messages')
        .select('id, name, message, is_read, created_at')
        .order('created_at', { ascending: false })
        .limit(5),
    ]).then(([urun, yayinda, kategori, bekleyen, okunmamis, tukenen, ayar, siparisler, mesajlar]) => {
      if (iptal) return
      setV({
        urun,
        yayinda,
        kategori,
        bekleyen,
        okunmamis,
        tukenen,
        satis: ayar?.data ? ayar.data.shop_enabled : null,
        siparisler: siparisler?.data ?? [],
        mesajlar: mesajlar?.data ?? [],
      })
    })

    return () => {
      iptal = true
    }
  }, [])

  const d = (x) => (v ? (x ?? '—') : '…')

  const kartlar = [
    {
      ad: 'Hazırlanmayı bekleyen sipariş',
      deger: d(v?.bekleyen),
      yol: '/admin/orders',
      vurgu: v?.bekleyen > 0,
    },
    { ad: 'Okunmamış mesaj', deger: d(v?.okunmamis), yol: '/admin/messages', vurgu: v?.okunmamis > 0 },
    {
      ad: 'Tükenen ürün',
      deger: d(v?.tukenen),
      yol: '/admin/products',
      vurgu: v?.tukenen > 0,
      not: 'Satışa açık olanlar',
    },
    {
      ad: 'Yayındaki ürün',
      deger: v ? `${v.yayinda ?? '—'} / ${v.urun ?? '—'}` : '…',
      yol: '/admin/products',
      not: 'yayında / toplam',
    },
    { ad: 'Kategori', deger: d(v?.kategori), yol: '/admin/categories' },
    {
      ad: 'Online satış',
      deger: v ? (v.satis == null ? '—' : v.satis ? 'Açık' : 'Kapalı') : '…',
      yol: '/admin/settings',
    },
  ]

  return (
    <>
      <h1 className="admin-baslik">Dashboard</h1>

      <div className="dash-grid">
        {kartlar.map((k) => (
          <Link key={k.ad} to={k.yol} className={`dash-kart ${k.vurgu ? 'vurgulu' : ''}`}>
            <span>{k.ad}</span>
            <strong>{k.deger}</strong>
            {k.not && <small>{k.not}</small>}
          </Link>
        ))}
      </div>

      <div className="dash-iki">
        <section className="admin-kutu">
          <div className="dash-baslik">
            <h3>Son siparişler</h3>
            <Link to="/admin/orders">Tümü →</Link>
          </div>

          {!v && <p>Yükleniyor...</p>}
          {v && v.siparisler.length === 0 && <p className="dash-bos">Henüz sipariş yok.</p>}

          <ul className="dash-liste">
            {(v?.siparisler ?? []).map((s) => (
              <li key={s.id}>
                <div>
                  <strong>#{s.order_no}</strong> · {s.customer_name}
                  <small>{tarih(s.created_at)}</small>
                </div>
                <div className="dash-sag">
                  <span>{tl(s.total)}</span>
                  <small>{DURUMLAR[s.status] ?? s.status}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="admin-kutu">
          <div className="dash-baslik">
            <h3>Son mesajlar</h3>
            <Link to="/admin/messages">Tümü →</Link>
          </div>

          {!v && <p>Yükleniyor...</p>}
          {v && v.mesajlar.length === 0 && <p className="dash-bos">Henüz mesaj yok.</p>}

          <ul className="dash-liste">
            {(v?.mesajlar ?? []).map((m) => (
              <li key={m.id}>
                <div>
                  <strong>{m.name}</strong>
                  {!m.is_read && <span className="etiket">Yeni</span>}
                  <small>{m.message.length > 80 ? m.message.slice(0, 80) + '…' : m.message}</small>
                </div>
                <div className="dash-sag">
                  <small>{tarih(m.created_at)}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="admin-kutu dash-hizli">
        <h3>Hızlı işlemler</h3>
        <div className="dash-butonlar">
          <Link to="/admin/products" className="btn btn-ana">Ürünleri yönet</Link>
          <Link to="/admin/home" className="btn btn-ikinci">Ana sayfa yazıları</Link>
          <Link to="/admin/banners" className="btn btn-ikinci">Bannerlar</Link>
          <Link to="/admin/qr" className="btn btn-ikinci">QR kodlar</Link>
        </div>
      </section>
    </>
  )
}

export default Dashboard

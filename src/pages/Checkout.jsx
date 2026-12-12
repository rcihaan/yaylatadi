import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCart } from '../hooks/useCart'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import { SEPET_URUN_ALANLARI, satirAnahtari, satirCoz, uygun, urunIdAnahtari } from '../utils/sepetSatir'
import './About.css'
import './Contact.css'
import './Cart.css'
import './Checkout.css'

const kurus = (tl) => Math.round(Number(tl) * 100)
const tl = (k) =>
  (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

const HATALAR = {
  SATIS_KAPALI: 'Online satış şu an kapalı.',
  URUN_UYGUN_DEGIL:
    'Sepetinizdeki bir ürün ya da seçenek artık satışta değil veya tükendi. Lütfen sepetinizi kontrol edin.',
  SEPET_GECERSIZ: 'Sepetiniz geçersiz. Lütfen sepetinizi kontrol edin.',
  COK_FAZLA_ISTEK: 'Kısa sürede çok fazla sipariş alındı. Lütfen biraz sonra tekrar deneyin.',
}

function Checkout() {
  useSayfaBasligi('Sipariş | YaylaTadı', 'Teslimat bilgileri.')

  const navigate = useNavigate()
  const ayar = useSiteSettings()
  const { items } = useCart()
  const [urunler, setUrunler] = useState({})
  const [yuklendi, setYuklendi] = useState(false)

  const [ad, setAd] = useState('')
  const [eposta, setEposta] = useState('')
  const [telefon, setTelefon] = useState('')
  const [adres, setAdres] = useState('')
  const [il, setIl] = useState('')
  const [ilce, setIlce] = useState('')
  const [not, setNot] = useState('')
  const [onay, setOnay] = useState(false)
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [hata, setHata] = useState('')

  const idAnahtar = urunIdAnahtari(items)

  useEffect(() => {
    if (!idAnahtar) return
    let iptal = false
    supabase
      .from('products')
      .select(SEPET_URUN_ALANLARI)
      .in('id', idAnahtar.split(','))
      .then(({ data, error }) => {
        if (iptal) return
        if (error) setHata('Sepet yüklenemedi: ' + error.message)
        else setUrunler(Object.fromEntries(data.map((p) => [p.id, p])))
        setYuklendi(true)
      })
    return () => {
      iptal = true
    }
  }, [idAnahtar])

  if (!ayar.yuklendi) {
    return (
      <section className="bolum">
        <p>Yükleniyor...</p>
      </section>
    )
  }

  if (!ayar.shop_enabled) {
    return (
      <section className="bolum" style={{ textAlign: 'center' }}>
        <h2>Online satış şu an kapalı</h2>
        <p style={{ color: 'var(--renk-yazi-soluk)', margin: '12px 0 24px' }}>
          Ürünlerimizi katalogdan inceleyebilirsiniz.
        </p>
        <Link to="/urunler" className="btn btn-ana">Kataloğa git</Link>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className="bolum" style={{ textAlign: 'center' }}>
        <h2>Sepetiniz boş</h2>
        <p style={{ margin: '12px 0 24px' }}>
          <Link to="/urunler" className="btn btn-ana">Ürünlere göz atın</Link>
        </p>
      </section>
    )
  }

  const satirlar = items.map((o) => satirCoz(o, urunler[o.id]))
  const sorunluVar = yuklendi && satirlar.some((s) => !uygun(s))

  const araToplam = satirlar.filter(uygun).reduce((t, s) => t + kurus(s.fiyat) * s.qty, 0)
  const esik = ayar.free_shipping_threshold != null ? kurus(ayar.free_shipping_threshold) : null
  const kargo = araToplam === 0 ? 0 : esik !== null && araToplam >= esik ? 0 : kurus(ayar.shipping_fee)

  const gonder = async (e) => {
    e.preventDefault()
    setHata('')

    if (ad.trim().length < 2) return setHata('Lütfen adınızı ve soyadınızı yazın.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta.trim())) {
      return setHata('Lütfen geçerli bir e-posta adresi yazın.')
    }
    if (telefon.replace(/\D/g, '').length < 10) return setHata('Lütfen geçerli bir telefon numarası yazın.')
    if (adres.trim().length < 10) return setHata('Lütfen açık adresinizi yazın.')
    if (il.trim().length < 2) return setHata('Lütfen ilinizi yazın.')
    if (ilce.trim().length < 2) return setHata('Lütfen ilçenizi yazın.')
    if (!onay) return setHata('Devam etmek için sözleşme onayını işaretleyin.')
    if (sorunluVar) return setHata('Sepetinizde satışta olmayan ürünler var. Lütfen sepete dönüp kaldırın.')

    setGonderiliyor(true)
    const { data, error } = await supabase.rpc('create_order', {
      // Fiyat gönderilmez: tutarı veritabanı seçenekten/üründen hesaplar
      p_items: items.map(({ id, variantId, qty }) => ({ id, variant_id: variantId ?? null, qty })),
      p_name: ad.trim(),
      p_email: eposta.trim(),
      p_phone: telefon.trim(),
      p_address: adres.trim(),
      p_city: il.trim(),
      p_district: ilce.trim(),
      p_note: not.trim() || null,
    })
    setGonderiliyor(false)

    if (error) {
      const kod = Object.keys(HATALAR).find((k) => (error.message || '').includes(k))
      return setHata(kod ? HATALAR[kod] : 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.')
    }

    const siparis = Array.isArray(data) ? data[0] : data
    if (!siparis?.o_token) return setHata('Sipariş oluşturulamadı. Lütfen tekrar deneyin.')

    navigate(`/siparis/${siparis.o_token}?odeme=basla`)
  }

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">Sipariş</span>
          <h1>Teslimat bilgileri</h1>
        </div>
      </header>

      <section className="bolum">
        <div className="sepet-grid">
          <form className="iletisim-form odeme-form" onSubmit={gonder} noValidate>
            <label>
              Ad soyad
              <input value={ad} onChange={(e) => setAd(e.target.value)} maxLength={100} autoComplete="name" />
            </label>

            <div className="odeme-cift">
              <label>
                E-posta
                <input
                  type="email"
                  value={eposta}
                  onChange={(e) => setEposta(e.target.value)}
                  maxLength={150}
                  autoComplete="email"
                />
              </label>
              <label>
                Telefon
                <input
                  type="tel"
                  value={telefon}
                  onChange={(e) => setTelefon(e.target.value)}
                  maxLength={30}
                  autoComplete="tel"
                />
              </label>
            </div>

            <label>
              Açık adres
              <textarea
                rows={3}
                value={adres}
                onChange={(e) => setAdres(e.target.value)}
                maxLength={500}
                autoComplete="street-address"
              />
            </label>

            <div className="odeme-cift">
              <label>
                İl
                <input value={il} onChange={(e) => setIl(e.target.value)} maxLength={60} autoComplete="address-level1" />
              </label>
              <label>
                İlçe
                <input value={ilce} onChange={(e) => setIlce(e.target.value)} maxLength={60} autoComplete="address-level2" />
              </label>
            </div>

            <label>
              Sipariş notu (isteğe bağlı)
              <textarea rows={2} value={not} onChange={(e) => setNot(e.target.value)} maxLength={500} />
            </label>

            <label className="odeme-onay">
              <input type="checkbox" checked={onay} onChange={(e) => setOnay(e.target.checked)} />
              <span>
                <Link to="/mesafeli-satis" target="_blank">Mesafeli satış sözleşmesini</Link> ve{' '}
                <Link to="/on-bilgilendirme" target="_blank">ön bilgilendirme formunu</Link>{' '}
                okudum, onaylıyorum.
              </span>
            </label>

            <small>
              Bilgileriniz siparişinizi teslim etmek için kullanılır.{' '}
              <Link to="/aydinlatma">Aydınlatma Metni</Link>
            </small>

            {sorunluVar && (
              <p className="login-hata">
                Sepetinizde satışta olmayan ya da tükenen ürünler var.{' '}
                <Link to="/sepet">Sepete dön</Link>
              </p>
            )}
            {hata && <p className="login-hata">{hata}</p>}

            <button type="submit" className="btn btn-ana" disabled={gonderiliyor || sorunluVar}>
              {gonderiliyor ? 'Sipariş oluşturuluyor...' : 'Siparişi Oluştur'}
            </button>
          </form>

          <aside className="sepet-ozet">
            <h2>Siparişiniz</h2>
            <ul className="odeme-liste">
              {satirlar.map((s) => (
                <li key={satirAnahtari(s)}>
                  <span>
                    {s.p?.name ?? 'Ürün'}
                    {s.v && ` (${s.v.label})`} × {s.qty}
                  </span>
                  <span>{uygun(s) ? tl(kurus(s.fiyat) * s.qty) : '—'}</span>
                </li>
              ))}
            </ul>
            <dl>
              <div>
                <dt>Ürünler</dt>
                <dd>{tl(araToplam)}</dd>
              </div>
              <div>
                <dt>Kargo</dt>
                <dd>{araToplam === 0 ? '—' : kargo === 0 ? 'Ücretsiz' : tl(kargo)}</dd>
              </div>
              <div className="sepet-genel">
                <dt>Toplam (KDV dahil)</dt>
                <dd>{tl(araToplam + kargo)}</dd>
              </div>
            </dl>
            <small>Kesin tutar sipariş oluşturulurken güncel fiyatlarla yeniden hesaplanır.</small>
          </aside>
        </div>
      </section>
    </>
  )
}

export default Checkout

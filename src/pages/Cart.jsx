import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCart } from '../hooks/useCart'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import { MAKS_ADET } from '../lib/cartContext'
import './About.css'
import './Cart.css'

// Para hesabı kuruş (tam sayı) üzerinden yapılır, ondalık hatası olmaz
const kurus = (tl) => Math.round(Number(tl) * 100)
const tl = (k) =>
  (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function Cart() {
  useSayfaBasligi('Sepetim | YaylaTadı', 'Sepetinizdeki ürünler.')

  const ayar = useSiteSettings()
  const { items, adetAyarla, cikar, temizle } = useCart()
  const [urunler, setUrunler] = useState({})
  const [yuklendi, setYuklendi] = useState(false)
  const [hata, setHata] = useState('')

  const idAnahtar = items.map((o) => o.id).sort().join(',')

  useEffect(() => {
    if (!idAnahtar) return
    let iptal = false

    async function getir() {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, slug, price, image_url, is_sellable, in_stock')
        .in('id', idAnahtar.split(','))

      if (iptal) return
      if (error) {
        setHata('Sepet yüklenemedi: ' + error.message)
      } else {
        setHata('')
        setUrunler(Object.fromEntries(data.map((p) => [p.id, p])))
      }
      setYuklendi(true)
    }

    getir()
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
      <>
        <header className="sayfa-ust">
          <div className="sayfa-ust-ic">
            <span className="kucuk-ust">Sepet</span>
            <h1>Sepetiniz boş.</h1>
          </div>
        </header>
        <section className="bolum" style={{ textAlign: 'center' }}>
          <Link to="/urunler" className="btn btn-ana">Ürünlere göz atın</Link>
        </section>
      </>
    )
  }

  const satirlar = items.map((o) => ({ ...o, p: urunler[o.id] }))
  const uygun = (s) => s.p && s.p.is_sellable && s.p.in_stock && Number(s.p.price) > 0

  const araToplam = satirlar.filter(uygun).reduce((t, s) => t + kurus(s.p.price) * s.qty, 0)
  const esik = ayar.free_shipping_threshold != null ? kurus(ayar.free_shipping_threshold) : null
  const kargo =
    araToplam === 0 ? 0 : esik !== null && araToplam >= esik ? 0 : kurus(ayar.shipping_fee)
  const genel = araToplam + kargo
  const kalanEsik = esik !== null && araToplam > 0 && araToplam < esik ? esik - araToplam : 0

  const sepetiTemizle = () => {
    if (window.confirm('Sepetteki tüm ürünler kaldırılacak. Devam edilsin mi?')) temizle()
  }

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">Sepet</span>
          <h1>Sepetim</h1>
        </div>
      </header>

      <section className="bolum">
        {hata && <p className="login-hata" style={{ marginBottom: '16px' }}>{hata}</p>}
        {!yuklendi && !hata && <p>Yükleniyor...</p>}

        {(yuklendi || hata) && (
          <div className="sepet-grid">
            <div className="sepet-liste">
              {satirlar.map((s) => {
                const sorun = !s.p || !s.p.is_sellable
                  ? 'Bu ürün artık satışta değil.'
                  : !s.p.in_stock
                    ? 'Bu ürün şu an tükendi.'
                    : ''
                return (
                  <article key={s.id} className={`sepet-satir ${sorun ? 'sorunlu' : ''}`}>
                    <div className="sepet-gorsel">
                      {s.p?.image_url ? (
                        <img src={s.p.image_url} alt="" loading="lazy" />
                      ) : (
                        <img className="yedek" src="/logo.png" alt="" />
                      )}
                    </div>

                    <div className="sepet-bilgi">
                      {s.p ? (
                        <Link to={`/urunler/${s.p.slug}`} className="sepet-ad">{s.p.name}</Link>
                      ) : (
                        <span className="sepet-ad">Ürün</span>
                      )}

                      {sorun ? (
                        <p className="sepet-sorun">{sorun}</p>
                      ) : (
                        <p className="sepet-birim">{tl(kurus(s.p.price))}</p>
                      )}

                      <div className="sepet-alt">
                        {!sorun && (
                          <div className="adet-sec" role="group" aria-label="Adet">
                            <button
                              type="button"
                              onClick={() => adetAyarla(s.id, s.qty - 1)}
                              disabled={s.qty <= 1}
                              aria-label="Azalt"
                            >
                              −
                            </button>
                            <span>{s.qty}</span>
                            <button
                              type="button"
                              onClick={() => adetAyarla(s.id, s.qty + 1)}
                              disabled={s.qty >= MAKS_ADET}
                              aria-label="Arttır"
                            >
                              +
                            </button>
                          </div>
                        )}
                        <button type="button" className="sepet-kaldir" onClick={() => cikar(s.id)}>
                          Kaldır
                        </button>
                      </div>
                    </div>

                    {!sorun && <strong className="sepet-satir-toplam">{tl(kurus(s.p.price) * s.qty)}</strong>}
                  </article>
                )
              })}

              <button type="button" className="filtre-temizle" onClick={sepetiTemizle}>
                Sepeti temizle
              </button>
            </div>

            <aside className="sepet-ozet">
              <h2>Sipariş özeti</h2>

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
                  <dd>{tl(genel)}</dd>
                </div>
              </dl>

              {kalanEsik > 0 && (
                <p className="sepet-ipucu">{tl(kalanEsik)} daha ekleyin, kargo ücretsiz olsun.</p>
              )}

              {araToplam > 0 ? (
                <Link to="/odeme" className="btn btn-ana">Siparişi Tamamla</Link>
              ) : (
                <button type="button" className="btn btn-ana" disabled>
                  Siparişi Tamamla
                </button>
              )}
              <small>
                Kesin tutar, sipariş oluşturulurken güncel fiyatlarla yeniden hesaplanır.
              </small>
            </aside>
          </div>
        )}
      </section>
    </>
  )
}

export default Cart

import '../pages/Cart.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCart } from '../hooks/useCart'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { MAKS_ADET } from '../lib/cartContext'
import './CartDrawer.css'

// Para hesabı kuruş (tam sayı) üzerinden yapılır, ondalık hatası olmaz
const kurus = (tl) => Math.round(Number(tl) * 100)
const tl = (k) =>
  (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function CartDrawer() {
  const ayar = useSiteSettings()
  const { items, cekmeceAcik, cekmeceKapat, adetAyarla, cikar } = useCart()
  const [sonuc, setSonuc] = useState({ anahtar: '', urunler: {} })
  const kapatDugme = useRef(null)

  const acik = cekmeceAcik && ayar.shop_enabled
  const anahtar = items.map((o) => o.id).sort().join(',')

  // Çekmece açılınca sepetteki ürünlerin güncel bilgilerini oku
  useEffect(() => {
    if (!acik || !anahtar) return
    let iptal = false
    supabase
      .from('products')
      .select('id, name, slug, price, image_url, is_sellable, in_stock')
      .in('id', anahtar.split(','))
      .then(({ data }) => {
        if (iptal) return
        setSonuc({ anahtar, urunler: Object.fromEntries((data ?? []).map((p) => [p.id, p])) })
      })
    return () => {
      iptal = true
    }
  }, [acik, anahtar])

  // Escape ile kapanır, açıkken arka plan kaymaz
  useEffect(() => {
    if (!acik) return
    const tus = (e) => {
      if (e.key === 'Escape') cekmeceKapat()
    }
    window.addEventListener('keydown', tus)
    const eskiTasma = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    kapatDugme.current?.focus()
    return () => {
      window.removeEventListener('keydown', tus)
      document.body.style.overflow = eskiTasma
    }
  }, [acik, cekmeceKapat])

  if (!acik) return null

  const hazir = sonuc.anahtar === anahtar
  const satirlar = items.map((o) => ({ ...o, p: sonuc.urunler[o.id] }))
  const uygun = (s) => s.p && s.p.is_sellable && s.p.in_stock && Number(s.p.price) > 0

  const araToplam = satirlar.filter(uygun).reduce((t, s) => t + kurus(s.p.price) * s.qty, 0)
  const esik = ayar.free_shipping_threshold != null ? kurus(ayar.free_shipping_threshold) : null
  const kargo = araToplam === 0 ? 0 : esik !== null && araToplam >= esik ? 0 : kurus(ayar.shipping_fee)
  const kalan = esik !== null && araToplam > 0 && araToplam < esik ? esik - araToplam : 0
  const yuzde = esik ? Math.min(100, Math.round((araToplam / esik) * 100)) : 0

  return (
    <div className="cekmece-arka" onClick={cekmeceKapat} role="presentation">
      <aside
        className="cekmece"
        role="dialog"
        aria-modal="true"
        aria-label="Sepetim"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cekmece-ust">
          <h2>Sepetim</h2>
          <button
            type="button"
            className="cekmece-kapat"
            ref={kapatDugme}
            onClick={cekmeceKapat}
            aria-label="Sepeti kapat"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cekmece-bos">
            <p>Sepetiniz boş.</p>
            <Link to="/urunler" className="btn btn-ana" onClick={cekmeceKapat}>
              Ürünlere göz atın
            </Link>
          </div>
        ) : (
          <>
            {hazir && esik !== null && araToplam > 0 && (
              <div className="kargo-cubuk">
                <p>
                  {kalan > 0 ? (
                    <>
                      <strong>{tl(kalan)}</strong> daha ekleyin, kargo ücretsiz olsun.
                    </>
                  ) : (
                    <strong>Kargo ücretsiz ✓</strong>
                  )}
                </p>
                <div className="kargo-ray" aria-hidden="true">
                  <div className="kargo-dolgu" style={{ width: `${yuzde}%` }} />
                </div>
              </div>
            )}

            <ul className="cekmece-liste">
              {satirlar.map((s) => {
                const sorun = !hazir
                  ? ''
                  : !s.p || !s.p.is_sellable
                    ? 'Bu ürün artık satışta değil.'
                    : !s.p.in_stock
                      ? 'Bu ürün şu an tükendi.'
                      : ''
                return (
                  <li key={s.id} className={sorun ? 'sorunlu' : ''}>
                    <div className="cekmece-gorsel">
                      {s.p?.image_url ? (
                        <img src={s.p.image_url} alt="" loading="lazy" />
                      ) : (
                        <img className="yedek" src="/logo.png" alt="" />
                      )}
                    </div>

                    <div className="cekmece-bilgi">
                      {s.p ? (
                        <Link to={`/urunler/${s.p.slug}`} className="cekmece-ad" onClick={cekmeceKapat}>
                          {s.p.name}
                        </Link>
                      ) : (
                        <span className="cekmece-ad">{hazir ? 'Ürün' : '...'}</span>
                      )}

                      {sorun ? (
                        <p className="cekmece-sorun">{sorun}</p>
                      ) : (
                        s.p && <p className="cekmece-birim">{tl(kurus(s.p.price))}</p>
                      )}

                      <div className="cekmece-islem">
                        {!sorun && s.p && (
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

                    {!sorun && s.p && <strong className="cekmece-toplam">{tl(kurus(s.p.price) * s.qty)}</strong>}
                  </li>
                )
              })}
            </ul>

            <div className="cekmece-alt">
              <dl>
                <div>
                  <dt>Ürünler</dt>
                  <dd>{tl(araToplam)}</dd>
                </div>
                <div>
                  <dt>Kargo</dt>
                  <dd>{araToplam === 0 ? '—' : kargo === 0 ? 'Ücretsiz' : tl(kargo)}</dd>
                </div>
                <div className="cekmece-genel">
                  <dt>Toplam (KDV dahil)</dt>
                  <dd>{tl(araToplam + kargo)}</dd>
                </div>
              </dl>

              <div className="cekmece-butonlar">
                <Link to="/sepet" className="btn btn-ikinci" onClick={cekmeceKapat}>
                  Sepete Git
                </Link>
                {araToplam > 0 ? (
                  <Link to="/odeme" className="btn btn-ana" onClick={cekmeceKapat}>
                    Siparişi Tamamla
                  </Link>
                ) : (
                  <button type="button" className="btn btn-ana" disabled>
                    Siparişi Tamamla
                  </button>
                )}
              </div>
              <button type="button" className="cekmece-devam" onClick={cekmeceKapat}>
                Alışverişe devam et
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer

import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useProduct } from '../hooks/useProduct'
import { useUrunJsonLd } from '../hooks/useUrunJsonLd'
import { useCart } from '../hooks/useCart'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { MAKS_ADET } from '../lib/cartContext'
import RelatedProducts from '../components/RelatedProducts'
import ProductGallery from '../components/ProductGallery'
import FavoriteButton from '../components/FavoriteButton'
import './ProductDetail.css'

function ProductDetail() {
  const { slug } = useParams()
  const { urun, yukleniyor, hata } = useProduct(slug)
  const { ekle, cekmeceAc } = useCart()
  const ayar = useSiteSettings()

  const [kopyalandi, setKopyalandi] = useState(false)
  const [adet, setAdet] = useState(1)
  const [eklendi, setEklendi] = useState(false)
  const [altBar, setAltBar] = useState(false)
  const [secimId, setSecimId] = useState(null)
  const satinAlmaRef = useRef(null)

  // Seçenekler: kullanıcının seçtiği, yoksa varsayılan (stokta değilse stoktaki ilk) seçenek
  const secenekler = urun?.secenekler ?? []
  const secenekli = secenekler.length > 0
  const stoktakiler = secenekler.filter((v) => v.in_stock)
  const seciliSecenek = secenekli
    ? stoktakiler.find((v) => v.id === secimId) ??
      stoktakiler.find((v) => v.is_default) ??
      stoktakiler[0] ??
      null
    : null
  const gosterilenFiyat = seciliSecenek ? seciliSecenek.price : urun?.price

  useUrunJsonLd(urun)

  // Sekme başlığı ve sayfa açıklaması (ürünün SEO alanlarından)
  useEffect(() => {
    if (!urun) return
    const eskiBaslik = document.title
    document.title = urun.seo_title || `${urun.name} | YaylaTadı`

    const meta = document.querySelector('meta[name="description"]')
    const eskiAciklama = meta?.getAttribute('content') ?? ''
    const yeniAciklama = urun.seo_description || urun.short_description || ''
    if (meta && yeniAciklama) meta.setAttribute('content', yeniAciklama)

    return () => {
      document.title = eskiBaslik
      if (meta) meta.setAttribute('content', eskiAciklama)
    }
  }, [urun])

  // Satın alma alanı ekrandan çıkınca telefonda alta yapışan çubuk göster
  const satisVar =
    !!urun &&
    ayar.shop_enabled &&
    urun.is_sellable === true &&
    urun.in_stock === true &&
    (!secenekli || !!seciliSecenek) &&
    Number(gosterilenFiyat) > 0

  useEffect(() => {
    const el = satinAlmaRef.current
    if (!satisVar || !el || typeof IntersectionObserver === 'undefined') return
    const gozlem = new IntersectionObserver(([e]) => setAltBar(!e.isIntersecting))
    gozlem.observe(el)
    return () => {
      gozlem.disconnect()
      setAltBar(false)
    }
  }, [satisVar, urun])

  // Yapışan çubuk varken WhatsApp düğmesi onun üstüne çıkar
  useEffect(() => {
    if (!altBar) return
    document.body.classList.add('yapisik-var')
    return () => document.body.classList.remove('yapisik-var')
  }, [altBar])

  // Büyük harfli adresleri küçük harfliye yönlendir
  if (slug !== slug.toLowerCase()) {
    return <Navigate to={`/urunler/${slug.toLowerCase()}`} replace />
  }

  const sepeteEkle = () => {
    if (secenekli && !seciliSecenek) return
    ekle(urun.id, adet, seciliSecenek?.id ?? null)
    cekmeceAc()
    setEklendi(true)
    setTimeout(() => setEklendi(false), 2500)
  }

  const paylas = async () => {
    const adres = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: urun.name, url: adres })
        return
      }
      await navigator.clipboard.writeText(adres)
      setKopyalandi(true)
      setTimeout(() => setKopyalandi(false), 2000)
    } catch {
      // kullanıcı paylaşımı iptal etti, sorun yok
    }
  }

  if (yukleniyor) {
    return (
      <section className="bolum">
        <p>Yükleniyor...</p>
      </section>
    )
  }

  if (hata) {
    return (
      <section className="bolum">
        <p>Ürün yüklenemedi: {hata}</p>
        <Link to="/urunler" className="detay-geri">← Kataloğa dön</Link>
      </section>
    )
  }

  if (!urun) {
    return (
      <section className="bolum" style={{ textAlign: 'center' }}>
        <h2>Ürün bulunamadı</h2>
        <p style={{ color: 'var(--renk-yazi-soluk)', margin: '12px 0 24px' }}>
          Aradığınız ürün kaldırılmış ya da bağlantı hatalı olabilir.
        </p>
        <Link to="/urunler" className="btn btn-ana">Kataloğa git</Link>
      </section>
    )
  }

  const gorseller = [urun.image_url, ...urun.galeri.map((g) => g.image_url)].filter(Boolean)

  const ozellikler = [
    { etiket: 'İçerik / Hammaddeler', deger: urun.ingredients },
    { etiket: 'Hacim / Ağırlık', deger: urun.volume },
    { etiket: 'Saklama Koşulları', deger: urun.storage_info },
    { etiket: 'Kullanım Bilgisi', deger: urun.usage_info },
  ].filter((o) => o.deger && o.deger.trim())

  const fiyatMetni =
    gosterilenFiyat !== null && gosterilenFiyat !== undefined
      ? Number(gosterilenFiyat).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺'
      : ''

  // Seçenekli ürünün tüm seçenekleri tükendiyse ürün tükenmiş sayılır
  const stokVar = urun.in_stock && (!secenekli || !!seciliSecenek)

  return (
    <section className="bolum">
      <nav className="detay-yol" aria-label="Sayfa yolu">
        <Link to="/urunler">Katalog</Link>
        {urun.categories && (
          <>
            <span>/</span>
            <Link to={`/urunler?kategori=${urun.categories.slug}`}>{urun.categories.name}</Link>
          </>
        )}
        <span>/</span>
        <strong>{urun.name}</strong>
      </nav>

      <div className="detay">
        <ProductGallery key={urun.id} gorseller={gorseller} ad={urun.name} />

        <div className="detay-bilgi">
          {urun.categories && (
            <Link
              to={`/urunler?kategori=${urun.categories.slug}`}
              className="detay-kategori"
            >
              {urun.categories.name}
            </Link>
          )}
          <h1>{urun.name}</h1>

          {urun.short_description && <p className="detay-kisa">{urun.short_description}</p>}

          {secenekli && (
            <div className="secenek-sec" role="radiogroup" aria-label="Seçenek">
              {secenekler.map((v) => {
                const secili = seciliSecenek?.id === v.id
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={secili}
                    className={`secenek-btn ${secili ? 'secili' : ''} ${v.in_stock ? '' : 'tukendi-secenek'}`}
                    disabled={!v.in_stock}
                    onClick={() => setSecimId(v.id)}
                    title={v.in_stock ? v.label : `${v.label} (tükendi)`}
                  >
                    {v.label}
                  </button>
                )
              })}
            </div>
          )}

          {fiyatMetni && <strong className="detay-fiyat">{fiyatMetni}</strong>}

          {urun.description && <p className="detay-aciklama">{urun.description}</p>}

          {ozellikler.length > 0 && (
            <dl className="detay-ozellikler">
              {ozellikler.map((o) => (
                <div key={o.etiket}>
                  <dt>{o.etiket}</dt>
                  <dd>{o.deger}</dd>
                </div>
              ))}
            </dl>
          )}

          {ayar.shop_enabled && urun.is_sellable && (
            <div className="satin-alma" ref={satinAlmaRef}>
              {stokVar ? (
                <>
                  <div className="adet-sec" role="group" aria-label="Adet">
                    <button
                      type="button"
                      onClick={() => setAdet((a) => Math.max(1, a - 1))}
                      disabled={adet <= 1}
                      aria-label="Azalt"
                    >
                      −
                    </button>
                    <span>{adet}</span>
                    <button
                      type="button"
                      onClick={() => setAdet((a) => Math.min(MAKS_ADET, a + 1))}
                      disabled={adet >= MAKS_ADET}
                      aria-label="Arttır"
                    >
                      +
                    </button>
                  </div>
                  <button type="button" className="btn btn-ana" onClick={sepeteEkle}>
                    {eklendi ? 'Sepete eklendi ✓' : 'Sepete Ekle'}
                  </button>
                </>
              ) : (
                <p className="tukendi">Bu ürün şu an tükendi.</p>
              )}
            </div>
          )}

          <div className="detay-butonlar">
            <FavoriteButton urun={urun} etiketli />
            <button className="btn btn-ikinci" onClick={paylas}>
              {kopyalandi ? 'Bağlantı kopyalandı ✓' : 'Paylaş'}
            </button>
            <Link to="/urunler" className="btn btn-ikinci">Tüm ürünler</Link>
          </div>
        </div>
      </div>

      {urun.categories && (
        <RelatedProducts kategoriSlug={urun.categories.slug} mevcutSlug={urun.slug} />
      )}

      {satisVar && altBar && (
        <div className="yapisik-bar">
          <div className="yapisik-bilgi">
            <strong>
              {urun.name}
              {seciliSecenek && ` (${seciliSecenek.label})`}
            </strong>
            {fiyatMetni && <span>{fiyatMetni}</span>}
          </div>
          <button type="button" className="btn btn-ana" onClick={sepeteEkle}>
            {eklendi ? 'Eklendi ✓' : 'Sepete Ekle'}
          </button>
        </div>
      )}
    </section>
  )
}

export default ProductDetail

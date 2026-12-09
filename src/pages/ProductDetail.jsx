import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useProduct } from '../hooks/useProduct'
import RelatedProducts from '../components/RelatedProducts'
import ProductGallery from '../components/ProductGallery'
import './ProductDetail.css'
import { useUrunJsonLd } from '../hooks/useUrunJsonLd'
import { useCart } from '../hooks/useCart'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { MAKS_ADET } from '../lib/cartContext'
import FavoriteButton from '../components/FavoriteButton'
function ProductDetail() {
  const { slug } = useParams()
  const { urun, yukleniyor, hata } = useProduct(slug)
  const [kopyalandi, setKopyalandi] = useState(false)
    const { ekle } = useCart()
  const ayar = useSiteSettings()
  const [adet, setAdet] = useState(1)
  const [eklendi, setEklendi] = useState(false)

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
  useUrunJsonLd(urun)
  // Büyük harfli adresleri küçük harfliye yönlendir
  if (slug !== slug.toLowerCase()) {
    return <Navigate to={`/urunler/${slug.toLowerCase()}`} replace />
  }
  const sepeteEkle = () => {
    ekle(urun.id, adet)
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

          {urun.price !== null && urun.price !== undefined && (
            <strong className="detay-fiyat">
              {Number(urun.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
            </strong>
          )}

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
            <div className="satin-alma">
              {urun.in_stock ? (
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
                  {eklendi && <Link to="/sepet" className="btn btn-ikinci">Sepete git</Link>}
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
    </section>
  )
}

export default ProductDetail
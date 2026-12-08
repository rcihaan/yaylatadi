import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useProduct } from '../hooks/useProduct'
import RelatedProducts from '../components/RelatedProducts'
import './ProductDetail.css'

function ProductDetail() {
  const { slug } = useParams()
  const { urun, yukleniyor, hata } = useProduct(slug)
  const [kopyalandi, setKopyalandi] = useState(false)
  const [gorselHata, setGorselHata] = useState(false)

  // Sekme başlığı ve sayfa açıklaması (ürünün SEO alanlarından)
  useEffect(() => {
    if (!urun) return
    const eskiBaslik = document.title
    document.title = urun.seo_title || `${urun.name} | YaylaTadı`

    let meta = document.querySelector('meta[name="description"]')
    const eskiAciklama = meta?.getAttribute('content') ?? ''
    const yeniAciklama = urun.seo_description || urun.short_description || ''
    if (meta && yeniAciklama) meta.setAttribute('content', yeniAciklama)

    return () => {
      document.title = eskiBaslik
      if (meta) meta.setAttribute('content', eskiAciklama)
    }
  }, [urun])

  // Büyük harfli adresleri küçük harfliye yönlendir
  if (slug !== slug.toLowerCase()) {
    return <Navigate to={`/urunler/${slug.toLowerCase()}`} replace />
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

  const gorselVar = urun.image_url && !gorselHata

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
        <div className="detay-gorsel">
          {gorselVar ? (
            <img src={urun.image_url} alt={urun.name} onError={() => setGorselHata(true)} />
          ) : (
            <div className="detay-yedek">
              <img src="/logo.png" alt="" />
              <span>Fotoğraf yakında</span>
            </div>
          )}
        </div>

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

          <div className="detay-butonlar">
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

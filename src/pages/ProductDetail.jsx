import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useProduct } from '../hooks/useProduct'
import RelatedProducts from '../components/RelatedProducts'
import './ProductDetail.css'

function ProductDetail() {
  const { slug } = useParams()
  const { urun, yukleniyor, hata } = useProduct(slug)
  const [kopyalandi, setKopyalandi] = useState(false)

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
  // /product/URUN-1 gibi büyük harfli adresleri küçük harfliye yönlendir
  if (slug !== slug.toLowerCase()) {
    return <Navigate to={`/product/${slug.toLowerCase()}`} replace />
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
        <Link to="/urunler" className="detay-geri">← Ürünlere dön</Link>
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
        <Link to="/urunler" className="btn btn-ana">Tüm ürünlere git</Link>
      </section>
    )
  }

  return (
    <section className="bolum">
      <Link to="/urunler" className="detay-geri">← Ürünlere dön</Link>

      <div className="detay">
        <div className="detay-gorsel">
          {urun.image_url ? (
            <img src={urun.image_url} alt={urun.name} />
          ) : (
            <span>Görsel yok</span>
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

          {urun.price !== null && urun.price !== undefined && (
            <strong className="detay-fiyat">
              {Number(urun.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
            </strong>
          )}

          {urun.description && <p className="detay-aciklama">{urun.description}</p>}

          <button className="btn btn-ikinci detay-paylas" onClick={paylas}>
            {kopyalandi ? 'Bağlantı kopyalandı ✓' : 'Paylaş'}
          </button>
        </div>
      </div>

      {urun.categories && (
        <RelatedProducts kategoriSlug={urun.categories.slug} mevcutSlug={urun.slug} />
      )}
    </section>
  )
}

export default ProductDetail

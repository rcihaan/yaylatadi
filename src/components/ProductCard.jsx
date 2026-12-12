import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FavoriteButton from './FavoriteButton'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useCart } from '../hooks/useCart'
import './ProductCard.css'

function ProductCard({ urun, yeni = false }) {
  const [gorselHata, setGorselHata] = useState(false)
  const [eklendi, setEklendi] = useState(false)
  const ayar = useSiteSettings()
  const { ekle, cekmeceAc } = useCart()
  const navigate = useNavigate()

  // Seçenekli ürün (250 ml / 500 ml...) karttan doğrudan eklenmez, seçim ürün sayfasında yapılır
  const secenekli = (urun.product_variants?.length ?? 0) > 0

  const gorselVar = urun.image_url && !gorselHata

  // Satış butonları yalnızca online satış açıkken, satışa açık ve fiyatlı ürünlerde görünür
  const satista = ayar.shop_enabled && urun.is_sellable === true && Number(urun.price) > 0
  const tukendi = satista && urun.in_stock === false

  const sepeteEkle = () => {
    if (secenekli) return navigate(`/urunler/${urun.slug}`)
    ekle(urun.id, 1)
    cekmeceAc()
    setEklendi(true)
    setTimeout(() => setEklendi(false), 1800)
  }

  return (
    <div className="urun-kart-kap">
      <Link to={`/urunler/${urun.slug}`} className="urun-kart">
        <div className="urun-gorsel">
          {gorselVar ? (
            <img
              src={urun.image_url}
              alt={urun.name}
              loading="lazy"
              onError={() => setGorselHata(true)}
            />
          ) : (
            <div className="urun-yedek">
              <img src="/logo.png" alt="" />
              <span>Fotoğraf yakında</span>
            </div>
          )}
          {tukendi && <span className="urun-rozet">Tükendi</span>}
          {yeni && !tukendi && <span className="urun-rozet yeni">Yeni</span>}
        </div>

        <div className="urun-bilgi">
          {urun.categories?.name && <span className="urun-kategori">{urun.categories.name}</span>}
          <h3>{urun.name}</h3>
          {(urun.short_description || urun.description) && (
            <p>{urun.short_description || urun.description}</p>
          )}
          {urun.price !== null && urun.price !== undefined && (
            <strong className="urun-fiyat">
              {Number(urun.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
            </strong>
          )}
          <span className="urun-incele">Ürünü İncele →</span>
        </div>
      </Link>

      <FavoriteButton urun={urun} />

      {satista && (
        <button
          type="button"
          className={`urun-sepet ${tukendi ? 'pasif' : ''} ${eklendi ? 'eklendi' : ''}`}
          disabled={tukendi}
          onClick={sepeteEkle}
        >
          {tukendi ? 'Tükendi' : secenekli ? 'Seçenek Seç' : eklendi ? 'Sepete eklendi ✓' : 'Sepete Ekle'}
        </button>
      )}
    </div>
  )
}

export default ProductCard

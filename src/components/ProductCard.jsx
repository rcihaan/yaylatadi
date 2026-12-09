import { useState } from 'react'
import { Link } from 'react-router-dom'
import FavoriteButton from './FavoriteButton'
import './ProductCard.css'

function ProductCard({ urun }) {
  const [gorselHata, setGorselHata] = useState(false)
  const gorselVar = urun.image_url && !gorselHata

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
    </div>
  )
}

export default ProductCard

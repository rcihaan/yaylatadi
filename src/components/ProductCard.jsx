import { Link } from 'react-router-dom'
import './ProductCard.css'

function ProductCard({ urun }) {
  return (
    <Link to={`/product/${urun.slug}`} className="urun-kart">
      <div className="urun-gorsel">
        {urun.image_url ? (
          <img src={urun.image_url} alt={urun.name} />
        ) : (
          <span>Görsel yok</span>
        )}
      </div>
      <div className="urun-bilgi">
        <h3>{urun.name}</h3>
        <p>{urun.description}</p>
        {urun.price !== null && urun.price !== undefined && (
          <strong className="urun-fiyat">
            {Number(urun.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
          </strong>
        )}
      </div>
    </Link>
  )
}

export default ProductCard

import { Link } from 'react-router-dom'
import './CategoryCard.css'

function CategoryCard({ kategori }) {
  return (
    <Link to={`/urunler?kategori=${kategori.slug}`} className="kategori-kart">
      <div className="kategori-gorsel">
        {kategori.image_url ? (
          <img src={kategori.image_url} alt={kategori.name} loading="lazy" />
        ) : (
          <span>{kategori.name.charAt(0)}</span>
        )}
      </div>
      <div className="kategori-metin">
        <h3>{kategori.name}</h3>
        {kategori.description && <p>{kategori.description}</p>}
        <span className="kategori-link">Ürünleri Gör →</span>
      </div>
    </Link>
  )
}

export default CategoryCard

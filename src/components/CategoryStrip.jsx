import { Link } from 'react-router-dom'
import { useCategories } from '../hooks/useCategories'
import './CategoryStrip.css'

function CategoryStrip() {
  const { kategoriler, yukleniyor } = useCategories()
  if (yukleniyor || kategoriler.length === 0) return null

  return (
    <nav className="serit" aria-label="Kategoriler">
      <div className="serit-ic">
        <Link to="/urunler" className="serit-oge">
          <span className="serit-daire serit-tumu">Tümü</span>
          <span className="serit-ad">Tüm ürünler</span>
        </Link>

        {kategoriler.map((k) => (
          <Link key={k.id} to={`/urunler?kategori=${k.slug}`} className="serit-oge">
            <span className="serit-daire">
              {k.image_url ? (
                <img src={k.image_url} alt="" loading="lazy" />
              ) : (
                <span className="serit-harf">{k.name.charAt(0)}</span>
              )}
            </span>
            <span className="serit-ad">{k.name}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default CategoryStrip

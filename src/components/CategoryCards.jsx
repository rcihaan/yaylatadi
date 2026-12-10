import { Link } from 'react-router-dom'
import { useCategories } from '../hooks/useCategories'
import './CategoryCards.css'

// Birden fazla aktif kategori varsa görselli kartlar olarak gösterilir
function CategoryCards() {
  const { kategoriler, yukleniyor } = useCategories()
  if (yukleniyor || kategoriler.length < 2) return null

  return (
    <section className="bolum" aria-label="Kategoriler">
      <div className="bolum-baslik">
        <h2>Kategorilere Göz Atın</h2>
      </div>

      <div className="kat-kartlar">
        {kategoriler.map((k) => (
          <Link key={k.id} to={`/urunler?kategori=${k.slug}`} className="kat-kart">
            {k.image_url ? (
              <img src={k.image_url} alt="" loading="lazy" />
            ) : (
              <span className="kat-harf" aria-hidden="true">
                {k.name.charAt(0)}
              </span>
            )}
            <span className="kat-alt">
              <strong>{k.name}</strong>
              <span>Ürünlere git →</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default CategoryCards

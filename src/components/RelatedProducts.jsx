import ProductCard from './ProductCard'
import { useProducts } from '../hooks/useProducts'

function RelatedProducts({ kategoriSlug, mevcutSlug }) {
  const { urunler } = useProducts({ kategoriSlug, limit: 5 })
  const liste = urunler.filter((u) => u.slug !== mevcutSlug).slice(0, 4)

  if (liste.length === 0) return null

  return (
    <section className="benzer">
      <div className="bolum-baslik">
        <h2>Diğer Ürünlerimizi Keşfedin</h2>
      </div>
      <div className="urun-grid">
        {liste.map((u) => (
          <ProductCard key={u.id} urun={u} />
        ))}
      </div>
    </section>
  )
}

export default RelatedProducts

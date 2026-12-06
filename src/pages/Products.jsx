import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useCategories } from '../hooks/useCategories'
import { useProducts } from '../hooks/useProducts'

function Products() {
  const { kategoriler } = useCategories()
  const [params, setParams] = useSearchParams()
  const seciliSlug = params.get('kategori')

  const { urunler, yukleniyor, hata } = useProducts({ kategoriSlug: seciliSlug })

  const sec = (slug) => {
    if (slug) setParams({ kategori: slug })
    else setParams({})
  }

  return (
    <section className="bolum">
      <div className="bolum-baslik">
        <h2>Ürünler</h2>
      </div>

      <div className="filtre-cubugu">
        <button
          className={`filtre-btn ${!seciliSlug ? 'secili' : ''}`}
          onClick={() => sec(null)}
        >
          Tümü
        </button>
        {kategoriler.map((k) => (
          <button
            key={k.id}
            className={`filtre-btn ${seciliSlug === k.slug ? 'secili' : ''}`}
            onClick={() => sec(k.slug)}
          >
            {k.name}
          </button>
        ))}
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}
      {hata && <p>Ürünler yüklenemedi: {hata}</p>}
      {!yukleniyor && !hata && urunler.length === 0 && (
        <p>Bu kategoride ürün bulunamadı.</p>
      )}

      <div className="urun-grid">
        {urunler.map((u) => (
          <ProductCard key={u.id} urun={u} />
        ))}
      </div>
    </section>
  )
}

export default Products

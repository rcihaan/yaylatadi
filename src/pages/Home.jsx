import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import CategoryCard from '../components/CategoryCard'
import ProductCard from '../components/ProductCard'
import { useCategories } from '../hooks/useCategories'
import { useProducts } from '../hooks/useProducts'

function Home() {
  const kat = useCategories()
  const oneCikan = useProducts({ sadeceOneCikan: true, limit: 3 })
  const tumu = useProducts({ limit: 6 })

  return (
    <>
      <Hero />

      <section className="bolum">
        <div className="bolum-baslik">
          <h2>Kategoriler</h2>
          <Link to="/kategoriler">Tümünü gör →</Link>
        </div>
        {kat.yukleniyor && <p>Yükleniyor...</p>}
        {kat.hata && <p>Kategoriler yüklenemedi: {kat.hata}</p>}
        {!kat.yukleniyor && !kat.hata && kat.kategoriler.length === 0 && (
          <p>Henüz kategori eklenmedi.</p>
        )}
        <div className="kategori-grid">
          {kat.kategoriler.slice(0, 4).map((k) => (
            <CategoryCard key={k.id} kategori={k} />
          ))}
        </div>
      </section>

      {(oneCikan.yukleniyor || oneCikan.urunler.length > 0) && (
        <section className="bolum">
          <div className="bolum-baslik">
            <h2>Öne Çıkan Ürünler</h2>
          </div>
          {oneCikan.yukleniyor && <p>Yükleniyor...</p>}
          {oneCikan.hata && <p>Ürünler yüklenemedi: {oneCikan.hata}</p>}
          <div className="urun-grid">
            {oneCikan.urunler.map((u) => (
              <ProductCard key={u.id} urun={u} />
            ))}
          </div>
        </section>
      )}

      <section className="bolum">
        <div className="bolum-baslik">
          <h2>Tüm Ürünler</h2>
          <Link to="/urunler">Tümünü gör →</Link>
        </div>
        {tumu.yukleniyor && <p>Yükleniyor...</p>}
        {tumu.hata && <p>Ürünler yüklenemedi: {tumu.hata}</p>}
        {!tumu.yukleniyor && !tumu.hata && tumu.urunler.length === 0 && (
          <p>Henüz ürün eklenmedi.</p>
        )}
        <div className="urun-grid">
          {tumu.urunler.map((u) => (
            <ProductCard key={u.id} urun={u} />
          ))}
        </div>
      </section>
    </>
  )
}

export default Home

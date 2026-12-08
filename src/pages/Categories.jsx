import CategoryCard from '../components/CategoryCard'
import { useCategories } from '../hooks/useCategories'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'

function Categories() {
    useSayfaBasligi('Kategoriler | YaylaTadı', 'YaylaTadı ürün kategorilerini keşfedin.')
  useSayfaBasligi(
    'Kategoriler | YaylaTadı',
    'Farklı kategorilerdeki ürünlerimizi keşfedin.'
  )
  const { kategoriler, yukleniyor, hata } = useCategories()

  return (
    <section className="bolum">
      <div className="bolum-baslik">
        <h2>Kategoriler</h2>
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}
      {hata && <p>Kategoriler yüklenemedi: {hata}</p>}
      {!yukleniyor && !hata && kategoriler.length === 0 && (
        <p>Henüz kategori eklenmedi.</p>
      )}

      <div className="kategori-grid">
        {kategoriler.map((k) => (
          <CategoryCard key={k.id} kategori={k} />
        ))}
      </div>
    </section>
  )
}

export default Categories

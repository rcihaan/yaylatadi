import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import CategoryCard from '../components/CategoryCard'
import ProductCard from '../components/ProductCard'
import { useCategories } from '../hooks/useCategories'
import { useProducts } from '../hooks/useProducts'
import './Home.css'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import CategoryStrip from '../components/CategoryStrip'
import PopularProducts from '../components/PopularProducts'
import TrustBand from '../components/TrustBand'

const DEGERLER = [
  { no: '01', baslik: 'Geleneksel Üretim Anlayışı', metin: 'Gelenekten ilham alan, sabırlı bir üretim yaklaşımı.' },
  { no: '02', baslik: 'Doğadan İlham Alan Ürünler', metin: 'Meyveler, bitkiler ve doğanın sunduğu çeşitlilik.' },
  { no: '03', baslik: 'Özenli Hazırlık', metin: 'Her ürün için özen ve dikkatle yürütülen hazırlık.' },
  { no: '04', baslik: "YaylaTadı'na Özgü Seçki", metin: 'Markamıza özel olarak bir araya getirilmiş ürünler.' },
]

function Home() {
    useSayfaBasligi(
    'YaylaTadı | Doğal Ürünler Kataloğu',
    'Doğadan gelen, gelenekten ilham alan ürünlerimizi keşfedin.'
  )
  const kat = useCategories()
  const oneCikan = useProducts({ sadeceOneCikan: true, limit: 6 })
  const tumu = useProducts({ limit: 8 })

  return (
    <>
      <HeroSlider />
      <CategoryStrip />
      <PopularProducts />
      <TrustBand />

      <section className="marka bolum" id="marka">
        <div className="marka-ic">
          <div>
            <span className="kucuk-ust">Marka</span>
            <h2>Doğallığın Değerini Yaşatıyoruz.</h2>
          </div>
          <p>
            YaylaTadı, geleneksel üretim anlayışını ve doğanın sunduğu çeşitliliği bir araya
            getiren bir markadır. Her ürünümüzde doğallığa, özenli üretime ve özgün lezzetlere
            önem veriyoruz.
          </p>
        </div>
      </section>

      {(kat.yukleniyor || kat.hata || kat.kategoriler.length > 0) && (
        <section className="bolum">
          <div className="bolum-baslik">
            <h2>Kategoriler</h2>
            <Link to="/kategoriler">Tümünü gör →</Link>
          </div>
          {kat.yukleniyor && <p>Yükleniyor...</p>}
          {kat.hata && <p>Kategoriler yüklenemedi: {kat.hata}</p>}
          <div className="kategori-grid uc-sutun">
            {kat.kategoriler.slice(0, 6).map((k) => (
              <CategoryCard key={k.id} kategori={k} />
            ))}
          </div>
        </section>
      )}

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

      <section className="bolum">
        <div className="degerler">
          {DEGERLER.map((d) => (
            <div className="deger" key={d.no}>
              <span>{d.no}</span>
              <h3>{d.baslik}</h3>
              <p>{d.metin}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="kapanis">
        <div className="kapanis-ic">
          <h2>YaylaTadı dünyasını keşfedin.</h2>
          <p>Doğadan gelen ürünlerimizi inceleyin ve sizin için hazırladığımız seçkiyi keşfedin.</p>
          <Link to="/urunler" className="btn btn-ana">Ürünleri Keşfet</Link>
        </div>
      </section>
    </>
  )
}

export default Home

import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import CategoryStrip from '../components/CategoryStrip'
import PopularProducts from '../components/PopularProducts'
import TrustBand from '../components/TrustBand'
import ThinBanners from '../components/ThinBanners'
import ProductCard from '../components/ProductCard'
import { useProducts } from '../hooks/useProducts'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import './Home.css'

// Boş satırla ayrılan metni paragraflara böler
function Paragraflar({ metin }) {
  return metin
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => <p key={i}>{p}</p>)
}

function Home() {
  useSayfaBasligi(
    'YaylaTadı | Doğal Ürünler Kataloğu',
    'Doğadan gelen, gelenekten ilham alan ürünlerimizi keşfedin.'
  )

  const ayar = useSiteSettings()
  const tumu = useProducts({ limit: 8 })

  const nedenBaslik = (ayar.why_title || '').trim()
  const nedenMetin = (ayar.why_text || '').trim()
  const nedenOgeler = (Array.isArray(ayar.why_items) ? ayar.why_items : [])
    .filter((i) => i && typeof i.title === 'string' && i.title.trim())
    .slice(0, 4)
  const nedenVar = ayar.yuklendi && (nedenBaslik || nedenMetin || nedenOgeler.length > 0)

  const kesfetBaslik = (ayar.discover_title || '').trim() || 'Ürünlerimizi Keşfedin'
  const kesfetMetin = (ayar.discover_text || '').trim()

  const hikayeMetin = (ayar.story_text || '').trim()
  const hikayeBaslik = (ayar.story_title || '').trim() || "YaylaTadı'nın Hikâyesi"
  const hikayeVar = ayar.yuklendi && hikayeMetin

  return (
    <>
      <HeroSlider />
      <CategoryStrip />
      <PopularProducts />
      <TrustBand />

      {nedenVar && (
        <section className="neden bolum" id="marka">
          <div className={`neden-ic ${nedenOgeler.length === 0 ? 'tek' : ''}`}>
            <div className="neden-yazi">
              {nedenBaslik && <h2>{nedenBaslik}</h2>}
              {nedenMetin && <Paragraflar metin={nedenMetin} />}
            </div>

            {nedenOgeler.length > 0 && (
              <ul className="neden-liste">
                {nedenOgeler.map((o, i) => (
                  <li key={i}>
                    <span className="neden-no">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{o.title}</h3>
                      {typeof o.text === 'string' && o.text.trim() && <p>{o.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <ThinBanners />

      {(tumu.yukleniyor || tumu.urunler.length > 0) && (
        <section className="bolum">
          <div className="bolum-baslik">
            <div>
              <h2>{kesfetBaslik}</h2>
              {kesfetMetin && <p className="bolum-metin">{kesfetMetin}</p>}
            </div>
            <Link to="/urunler">Tümünü gör →</Link>
          </div>
          {tumu.yukleniyor && <p>Yükleniyor...</p>}
          {tumu.hata && <p>Ürünler yüklenemedi: {tumu.hata}</p>}
          <div className="urun-grid">
            {tumu.urunler.map((u) => (
              <ProductCard key={u.id} urun={u} />
            ))}
          </div>
        </section>
      )}

      {hikayeVar && (
        <section className="hikaye bolum">
          <div className={`hikaye-ic ${ayar.story_image_url ? 'gorselli' : ''}`}>
            {ayar.story_image_url && (
              <div className="hikaye-gorsel">
                <img src={ayar.story_image_url} alt="" loading="lazy" />
              </div>
            )}
            <div className="hikaye-yazi">
              <span className="kucuk-ust">Hikâyemiz</span>
              <h2>{hikayeBaslik}</h2>
              <div className="hikaye-metin">
                <Paragraflar metin={hikayeMetin} />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export default Home

import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { useProducts } from '../hooks/useProducts'
import { useSiteSettings } from '../hooks/useSiteSettings'
import './PopularProducts.css'

const VARSAYILAN_BASLIK = 'Çok Tercih Edilen Ürünler'

function Grup({ liste, kopya }) {
  return (
    <div
      className={`populer-grup ${kopya ? 'kopya' : ''}`}
      aria-hidden={kopya ? 'true' : undefined}
      ref={
        kopya
          ? (el) => {
              if (el) el.inert = true // kopyadaki bağlantılara klavye ile gidilmesin
            }
          : undefined
      }
    >
      {liste.map((u, i) => (
        <div className="populer-oge" key={`${u.id}-${i}`}>
          <ProductCard urun={u} />
        </div>
      ))}
    </div>
  )
}

function PopularProducts() {
  const ayar = useSiteSettings()
  const { urunler, yukleniyor } = useProducts({ sadecePopuler: true, limit: 12 })
  const [durdu, setDurdu] = useState(false)

  if (yukleniyor || urunler.length === 0) return null

  const baslik = (ayar.popular_title || '').trim() || VARSAYILAN_BASLIK
  const metin = (ayar.popular_text || '').trim()

  const kayar = urunler.length >= 2
  // Bir grup, ekran genişliğinden geniş olacak kadar ürün içermeli
  const tekrar = Math.max(1, Math.ceil(6 / urunler.length))
  const liste = Array.from({ length: tekrar }).flatMap(() => urunler)
  const sure = liste.length * 5 // kart başına 5 saniye (yavaş akış)

  return (
    <section className={`bolum populer ${durdu ? 'durdu' : ''}`}>
      <div className="bolum-baslik">
        <div>
          <h2>{baslik}</h2>
          {metin && <p className="populer-metin">{metin}</p>}
        </div>
        <div className="populer-sag">
          {kayar && (
            <button
              type="button"
              className="populer-durdur"
              onClick={() => setDurdu((d) => !d)}
              aria-pressed={durdu}
            >
              {durdu ? 'Oynat' : 'Durdur'}
            </button>
          )}
          <Link to="/urunler">Tümünü gör →</Link>
        </div>
      </div>

      {kayar ? (
        <div className="populer-yol">
          <div className="populer-iz" style={{ '--sure': `${sure}s` }}>
            <Grup liste={liste} />
            <Grup liste={liste} kopya />
          </div>
        </div>
      ) : (
        <div className="urun-grid">
          {urunler.map((u) => (
            <ProductCard key={u.id} urun={u} />
          ))}
        </div>
      )}
    </section>
  )
}

export default PopularProducts

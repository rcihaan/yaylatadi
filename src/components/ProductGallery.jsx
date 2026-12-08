import { useState } from 'react'

function ProductGallery({ gorseller, ad }) {
  const [secili, setSecili] = useState(0)
  const [bozuk, setBozuk] = useState([])

  const gecerli = gorseller.filter((g) => !bozuk.includes(g))
  const aktif = gecerli[Math.min(secili, gecerli.length - 1)]

  const bozukIsaretle = (g) => setBozuk((b) => (b.includes(g) ? b : [...b, g]))

  return (
    <div className="galeri">
      <div className="detay-gorsel">
        {aktif ? (
          <img src={aktif} alt={ad} onError={() => bozukIsaretle(aktif)} />
        ) : (
          <div className="detay-yedek">
            <img src="/logo.png" alt="" />
            <span>Fotoğraf yakında</span>
          </div>
        )}
      </div>

      {gecerli.length > 1 && (
        <div className="galeri-kucuk">
          {gecerli.map((g, i) => (
            <button
              key={g}
              type="button"
              className={`galeri-kucuk-btn ${g === aktif ? 'secili' : ''}`}
              onClick={() => setSecili(i)}
              aria-label={`${ad} fotoğraf ${i + 1}`}
            >
              <img src={g} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProductGallery

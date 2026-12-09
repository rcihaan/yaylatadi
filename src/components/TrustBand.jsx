import { useSiteSettings } from '../hooks/useSiteSettings'
import './TrustBand.css'

function TrustBand() {
  const ayar = useSiteSettings()

  // Satışa ait güven ifadeleri yalnızca online satış açıkken görünür
  if (!ayar.shop_enabled) return null

  const liste = (Array.isArray(ayar.trust_items) ? ayar.trust_items : [])
    .filter((i) => i && typeof i.title === 'string' && i.title.trim())
    .slice(0, 4)

  if (liste.length === 0) return null

  return (
    <section className="bolum">
      <div className="guven">
        {liste.map((i, n) => (
          <div className="guven-oge" key={n}>
            <strong>{i.title}</strong>
            {typeof i.text === 'string' && i.text.trim() && <p>{i.text}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

export default TrustBand

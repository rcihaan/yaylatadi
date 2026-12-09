import { useFavorites } from '../hooks/useFavorites'
import Kalp from './Kalp'
import './FavoriteButton.css'

function FavoriteButton({ urun, etiketli = false }) {
  const { icinde, degistir } = useFavorites()
  const secili = icinde(urun.id)

  if (etiketli) {
    return (
      <button
        type="button"
        className={`btn btn-ikinci fav-etiketli ${secili ? 'secili' : ''}`}
        onClick={() => degistir(urun.id)}
        aria-pressed={secili}
      >
        <Kalp dolu={secili} boyut={18} />
        {secili ? 'Favorilerde' : 'Favorilere ekle'}
      </button>
    )
  }

  return (
    <button
      type="button"
      className={`fav-kart ${secili ? 'secili' : ''}`}
      onClick={() => degistir(urun.id)}
      aria-pressed={secili}
      aria-label={secili ? `${urun.name} favorilerden çıkar` : `${urun.name} favorilere ekle`}
    >
      <Kalp dolu={secili} boyut={20} />
    </button>
  )
}

export default FavoriteButton

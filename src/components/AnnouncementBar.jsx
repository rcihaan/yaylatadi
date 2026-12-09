import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { baglantiTuru } from '../utils/baglanti'
import './AnnouncementBar.css'

function AnnouncementBar() {
  const ayar = useSiteSettings()
  const metin = (ayar.announcement_text || '').trim()
  if (!metin) return null

  const tur = baglantiTuru(ayar.announcement_link)

  return (
    <div className="duyuru" role="note">
      {tur === 'ic' ? (
        <Link to={ayar.announcement_link}>{metin}</Link>
      ) : tur === 'dis' ? (
        <a href={ayar.announcement_link} target="_blank" rel="noreferrer">
          {metin}
        </a>
      ) : (
        <span>{metin}</span>
      )}
    </div>
  )
}

export default AnnouncementBar

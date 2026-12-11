import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { baglantiTuru } from '../utils/baglanti'
import './AnnouncementBar.css'

function Oge({ oge }) {
  const tur = baglantiTuru(oge.link)
  const metin = oge.text.trim()
  if (tur === 'ic') return <Link to={oge.link}>{metin}</Link>
  if (tur === 'dis') {
    return (
      <a href={oge.link} target="_blank" rel="noreferrer">
        {metin}
      </a>
    )
  }
  return <span>{metin}</span>
}

function AnnouncementBar() {
  const ayar = useSiteSettings()
  const [i, setI] = useState(0)
  const [bekle, setBekle] = useState(false)
  const [azalt] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const liste = (Array.isArray(ayar.announcements) ? ayar.announcements : [])
    .filter((o) => o && typeof o.text === 'string' && o.text.trim())
    .slice(0, 3)
  const n = liste.length

  useEffect(() => {
    if (n < 2 || bekle || azalt) return
    const z = setInterval(() => setI((x) => (x + 1) % n), 4500)
    return () => clearInterval(z)
  }, [n, bekle, azalt])

  if (n === 0) return null

  // Hareketi azaltmak isteyenler için hepsi birlikte gösterilir
  if (azalt) {
    return (
      <div className="duyuru duyuru-hepsi" role="note" data-nosnippet>
        {liste.map((o, k) => (
          <Oge key={k} oge={o} />
        ))}
      </div>
    )
  }

  const aktif = liste[i % n]

  return (
    <div
      className="duyuru"
      role="note"
      data-nosnippet
      onMouseEnter={() => setBekle(true)}
      onMouseLeave={() => setBekle(false)}
      onFocus={() => setBekle(true)}
      onBlur={() => setBekle(false)}
    >
      <div className="duyuru-oge" key={i % n}>
        <Oge oge={aktif} />
      </div>
    </div>
  )
}

export default AnnouncementBar

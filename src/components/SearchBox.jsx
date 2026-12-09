import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { aramaTemizle } from '../utils/aramaTemizle'
import './SearchBox.css'

const fiyat = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function SearchBox({ onKapat }) {
  const navigate = useNavigate()
  const [metin, setMetin] = useState('')
  const [sonuc, setSonuc] = useState({ q: '', urunler: [], hata: false })

  const temiz = aramaTemizle(metin)

  // Yazmayı bırakınca (250 ms) önerileri getir
  useEffect(() => {
    if (temiz.length < 2) return
    let iptal = false

    const zamanlayici = setTimeout(async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, slug, price, image_url, categories(name)')
        .eq('is_active', true)
        .or(`name.ilike.*${temiz}*,description.ilike.*${temiz}*`)
        .order('sort_order', { ascending: true })
        .limit(6)

      if (iptal) return
      setSonuc({ q: temiz, urunler: data ?? [], hata: !!error })
    }, 250)

    return () => {
      iptal = true
      clearTimeout(zamanlayici)
    }
  }, [temiz])

  // Esc ile kapanır
  useEffect(() => {
    const tus = (e) => {
      if (e.key === 'Escape') onKapat()
    }
    window.addEventListener('keydown', tus)
    return () => window.removeEventListener('keydown', tus)
  }, [onKapat])

  const hazir = temiz.length >= 2 && sonuc.q === temiz

  const gonder = (e) => {
    e.preventDefault()
    const m = metin.trim().slice(0, 60)
    if (!m) return
    navigate(`/urunler?ara=${encodeURIComponent(m)}`)
    onKapat()
  }

  return (
    <>
      <div className="arama-arka" onClick={onKapat} role="presentation" />

      <div className="header-arama" role="search">
        <form className="header-arama-form" onSubmit={gonder}>
          <input
            type="search"
            value={metin}
            onChange={(e) => setMetin(e.target.value)}
            placeholder="Ürün ara... (örn. elma)"
            maxLength={60}
            autoFocus
            aria-label="Ürün ara"
          />
          <button type="submit" className="btn btn-ana">Ara</button>
        </form>

        {temiz.length >= 2 && !hazir && <p className="arama-bilgi">Aranıyor...</p>}
        {hazir && sonuc.hata && <p className="arama-bilgi">Arama şu an yapılamıyor.</p>}
        {hazir && !sonuc.hata && sonuc.urunler.length === 0 && (
          <p className="arama-bilgi">"{temiz}" için sonuç bulunamadı.</p>
        )}

        {hazir && sonuc.urunler.length > 0 && (
          <>
            <ul className="arama-liste">
              {sonuc.urunler.map((u) => (
                <li key={u.id}>
                  <Link to={`/urunler/${u.slug}`} onClick={onKapat}>
                    <span className="arama-gorsel">
                      {u.image_url ? (
                        <img src={u.image_url} alt="" loading="lazy" />
                      ) : (
                        <img className="yedek" src="/logo.png" alt="" />
                      )}
                    </span>
                    <span className="arama-bilgi-kutu">
                      <strong>{u.name}</strong>
                      {u.categories?.name && <small>{u.categories.name}</small>}
                    </span>
                    {u.price !== null && u.price !== undefined && (
                      <span className="arama-fiyat">{fiyat(u.price)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              to={`/urunler?ara=${encodeURIComponent(temiz)}`}
              className="arama-hepsi"
              onClick={onKapat}
            >
              Tüm sonuçları gör →
            </Link>
          </>
        )}
      </div>
    </>
  )
}

export default SearchBox

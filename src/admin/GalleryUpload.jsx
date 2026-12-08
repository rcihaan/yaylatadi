import { useEffect, useMemo, useRef } from 'react'
import { gorselDogrula } from '../utils/gorsel'

function GalleryUpload({ mevcut, silinen, yeni, onMevcutSil, onYeniEkle, onYeniKaldir, onHata, maks = 8 }) {
  const girdi = useRef(null)

  const onizlemeler = useMemo(() => yeni.map((f) => URL.createObjectURL(f)), [yeni])

  useEffect(() => {
    return () => onizlemeler.forEach((u) => URL.revokeObjectURL(u))
  }, [onizlemeler])

  const kalan = mevcut.filter((g) => !silinen.includes(g.id))
  const toplam = kalan.length + yeni.length

  const secildi = (e) => {
    const dosyalar = Array.from(e.target.files || [])
    e.target.value = ''
    if (dosyalar.length === 0) return

    const sorun = dosyalar.map(gorselDogrula).find(Boolean)
    if (sorun) return onHata(sorun)

    if (toplam + dosyalar.length > maks) {
      return onHata(`En fazla ${maks} ek fotoğraf eklenebilir.`)
    }

    onHata('')
    onYeniEkle(dosyalar)
  }

  return (
    <div className="galeri-alan">
      <span className="gorsel-etiket">Ek fotoğraflar ({toplam}/{maks})</span>

      {toplam > 0 && (
        <div className="galeri-liste">
          {kalan.map((g) => (
            <div className="galeri-oge" key={g.id}>
              <img src={g.image_url} alt="" />
              <button type="button" className="galeri-sil" onClick={() => onMevcutSil(g.id)} aria-label="Fotoğrafı kaldır">
                ✕
              </button>
            </div>
          ))}
          {yeni.map((f, i) => (
            <div className="galeri-oge" key={`${f.name}-${i}`}>
              <img src={onizlemeler[i]} alt="" />
              <span className="galeri-yeni">Yeni</span>
              <button type="button" className="galeri-sil" onClick={() => onYeniKaldir(i)} aria-label="Fotoğrafı kaldır">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="gorsel-butonlar">
        <button
          type="button"
          className="btn btn-ikinci"
          onClick={() => girdi.current.click()}
          disabled={toplam >= maks}
        >
          Ek fotoğraf ekle
        </button>
      </div>

      <input
        ref={girdi}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={secildi}
        hidden
      />

      <small>Birden fazla seçebilirsin. Fotoğraflar Kaydet'e basınca yüklenir.</small>
    </div>
  )
}

export default GalleryUpload

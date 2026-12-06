import { useEffect, useRef, useState } from 'react'
import { gorselDogrula } from '../utils/gorsel'

function ImageUpload({ mevcutUrl, dosya, kaldir, onDosya, onKaldir, onHata }) {
  const girdi = useRef(null)
  const [onizleme, setOnizleme] = useState('')

  useEffect(() => {
    if (!dosya) {
      setOnizleme('')
      return
    }
    const adres = URL.createObjectURL(dosya)
    setOnizleme(adres)
    return () => URL.revokeObjectURL(adres)
  }, [dosya])

  const gosterilen = onizleme || (!kaldir ? mevcutUrl : '')

  const secildi = (e) => {
    const secilen = e.target.files?.[0]
    e.target.value = '' // aynı dosya tekrar seçilebilsin
    if (!secilen) return

    const sorun = gorselDogrula(secilen)
    if (sorun) return onHata(sorun)

    onHata('')
    onDosya(secilen)
  }

  return (
    <div className="gorsel-alan">
      <span className="gorsel-etiket">Fotoğraf</span>

      <div className="gorsel-onizleme">
        {gosterilen ? <img src={gosterilen} alt="Önizleme" /> : <span>Fotoğraf yok</span>}
      </div>

      <div className="gorsel-butonlar">
        <button type="button" className="btn btn-ikinci" onClick={() => girdi.current.click()}>
          {gosterilen ? 'Fotoğrafı değiştir' : 'Fotoğraf seç'}
        </button>
        {gosterilen && (
          <button type="button" className="btn btn-ikinci" onClick={onKaldir}>
            Kaldır
          </button>
        )}
      </div>

      <input
        ref={girdi}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={secildi}
        hidden
      />

      <small>
        JPG, PNG veya WebP, en fazla 5 MB. Fotoğraf Kaydet'e basınca yüklenir.
      </small>
    </div>
  )
}

export default ImageUpload

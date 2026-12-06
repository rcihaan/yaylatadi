import { useEffect, useState } from 'react'
import { qrOlustur, qrIndir, urunBaglantisi } from '../utils/qr'
import './QRCard.css'

function QRCard({ urun }) {
  const [qr, setQr] = useState('')
  const [kopyalandi, setKopyalandi] = useState(false)

  const canliLink = urunBaglantisi(urun.slug)
  const yerelLink = `${window.location.origin}/product/${urun.slug}`
  const pasif = urun.is_active === false

  useEffect(() => {
    let iptal = false
    qrOlustur(urun.slug, 400).then((veri) => {
      if (!iptal) setQr(veri)
    })
    return () => {
      iptal = true
    }
  }, [urun.slug])

  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(canliLink)
      setKopyalandi(true)
      setTimeout(() => setKopyalandi(false), 2000)
    } catch {
      window.prompt('Bağlantıyı kopyalayın:', canliLink)
    }
  }

  return (
    <div className={`qr-kart ${pasif ? 'qr-pasif' : ''}`}>
      {pasif && (
        <p className="qr-uyari">Pasif ürün: aktif yapılana kadar QR "Ürün bulunamadı" gösterir.</p>
      )}

      <div className="qr-gorsel">
        {qr ? <img src={qr} alt={`${urun.name} QR kodu`} /> : <span>Hazırlanıyor...</span>}
      </div>

      <h3>{urun.name}</h3>
      <p className="qr-link">{canliLink}</p>

      <div className="qr-butonlar">
        <button className="qr-btn qr-btn-ana" onClick={() => qrIndir(urun.slug, urun.slug)}>
          PNG indir
        </button>
        <button className="qr-btn" onClick={kopyala}>
          {kopyalandi ? 'Kopyalandı ✓' : 'Bağlantıyı kopyala'}
        </button>
        <a className="qr-btn" href={yerelLink} target="_blank" rel="noreferrer">
          Test et
        </a>
      </div>
    </div>
  )
}

export default QRCard

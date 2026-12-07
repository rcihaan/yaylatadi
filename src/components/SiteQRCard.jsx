import { useEffect, useState } from 'react'
import { siteQrOlustur, siteQrIndir, siteBaglantisi } from '../utils/qr'
import './QRCard.css'

function SiteQRCard() {
  const [qr, setQr] = useState('')
  const [kopyalandi, setKopyalandi] = useState(false)
  const adres = siteBaglantisi()

  useEffect(() => {
    let iptal = false
    siteQrOlustur(400).then((v) => {
      if (!iptal) setQr(v)
    })
    return () => {
      iptal = true
    }
  }, [])

  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(adres)
      setKopyalandi(true)
      setTimeout(() => setKopyalandi(false), 2000)
    } catch {
      window.prompt('Bağlantıyı kopyalayın:', adres)
    }
  }

  return (
    <div className="qr-kart site-qr">
      <div className="qr-gorsel">
        {qr ? <img src={qr} alt="Site QR kodu" /> : <span>Hazırlanıyor...</span>}
      </div>
      <div className="site-qr-bilgi">
        <h3>YAYLATADI – Site QR kodu</h3>
        <p>Okutulunca sitenin ana sayfası açılır.</p>
        <p className="qr-link">{adres}</p>
        <div className="qr-butonlar" style={{ justifyContent: 'flex-start' }}>
          <button className="qr-btn qr-btn-ana" onClick={siteQrIndir}>PNG indir</button>
          <button className="qr-btn" onClick={kopyala}>
            {kopyalandi ? 'Kopyalandı ✓' : 'Bağlantıyı kopyala'}
          </button>
          <a className="qr-btn" href={adres} target="_blank" rel="noreferrer">Siteyi aç</a>
        </div>
      </div>
    </div>
  )
}

export default SiteQRCard

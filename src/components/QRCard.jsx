import './QRCard.css'
import { useState } from 'react'
import { qrOlustur, urunBaglantisi } from '../utils/qr'

function QRCard({ urun }) {
  const [qr, setQr] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')

  const url = urunBaglantisi(urun.slug)

  async function qrOlusturVeGoster() {
    try {
      setYukleniyor(true)
      setHata('')

      const sonuc = await qrOlustur(url)
      setQr(sonuc)
    } catch (error) {
      setHata('QR kod oluşturulamadı.')
      console.error(error)
    } finally {
      setYukleniyor(false)
    }
  }

  function indir() {
    if (!qr) return

    const link = document.createElement('a')
    link.href = qr
    link.download = `${urun.slug}-qr.png`
    link.click()
  }

  return (
    <div className="qr-kart">
      <h3>{urun.name}</h3>

      <span className={urun.is_active ? 'qr-aktif' : 'qr-pasif'}>
        {urun.is_active ? 'Aktif' : 'Pasif'}
      </span>

      <p className="qr-link">{url}</p>

      {qr ? (
        <img
          src={qr}
          alt={`${urun.name} QR kodu`}
          className="qr-gorsel"
        />
      ) : (
        <div className="qr-bos">
          QR kod henüz oluşturulmadı.
        </div>
      )}

      {hata && <p className="login-hata">{hata}</p>}

      <div className="qr-butonlar">
        <button
          className="btn"
          onClick={qrOlusturVeGoster}
          disabled={yukleniyor}
        >
          {yukleniyor ? 'Oluşturuluyor...' : 'QR Kod Oluştur'}
        </button>

        <button
          className="btn btn-ikinci"
          onClick={indir}
          disabled={!qr}
        >
          QR Kod İndir
        </button>
      </div>
    </div>
  )
}

export default QRCard

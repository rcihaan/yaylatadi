import { useEffect, useRef, useState } from 'react'
import './OdemeKutusu.css'

const PAYTR_JS = 'https://www.paytr.com/js/iframeResizer.min.js'

const tl = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

async function istek(yol, govde) {
  const r = await fetch(yol, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(govde),
  })
  const veri = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(veri.hata || 'İşlem yapılamadı.')
  return veri
}

// Ödeme alanı: PayTR iframe'i (gerçek mod) ya da deneme ekranı (sahte mod, yalnızca preview).
function OdemeKutusu({ token, otomatik, sonuclandi }) {
  const [asama, setAsama] = useState('hazir') // hazir | yukleniyor | paytr | sahte | hata
  const [iframeUrl, setIframeUrl] = useState('')
  const [tutar, setTutar] = useState(0)
  const [mesaj, setMesaj] = useState('')
  const iframeRef = useRef(null)
  const otomatikBasladi = useRef(false)

  async function baslat() {
    setAsama('yukleniyor')
    setMesaj('')
    try {
      const v = await istek('/api/odeme-baslat', { token })
      if (v.mod === 'sahte') {
        setTutar(v.tutar)
        setAsama('sahte')
      } else {
        setIframeUrl(v.iframeUrl)
        setAsama('paytr')
      }
    } catch (e) {
      setMesaj(e.message)
      setAsama('hata')
    }
  }

  useEffect(() => {
    if (otomatik && !otomatikBasladi.current) {
      otomatikBasladi.current = true
      baslat()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otomatik])

  // PayTR iframe yüksekliğini otomatik ayarlayan betik
  useEffect(() => {
    if (asama !== 'paytr') return
    const s = document.createElement('script')
    s.src = PAYTR_JS
    s.async = true
    s.onload = () => {
      if (window.iFrameResize && iframeRef.current) window.iFrameResize({}, '#paytriframe')
    }
    document.body.appendChild(s)
    return () => s.remove()
  }, [asama])

  async function sahteSonuc(sonuc) {
    setAsama('yukleniyor')
    try {
      await istek('/api/odeme-sahte', { token, sonuc })
      setAsama('hazir')
      sonuclandi()
    } catch (e) {
      setMesaj(e.message)
      setAsama('hata')
    }
  }

  if (asama === 'yukleniyor') return <p className="odeme-kutu-not">Ödeme sayfası hazırlanıyor...</p>

  if (asama === 'paytr') {
    return (
      <div className="odeme-kutu">
        <iframe
          id="paytriframe"
          ref={iframeRef}
          src={iframeUrl}
          title="Güvenli ödeme"
          frameBorder="0"
          scrolling="no"
          style={{ width: '100%' }}
        />
      </div>
    )
  }

  if (asama === 'sahte') {
    return (
      <div className="odeme-kutu odeme-sahte">
        <strong>Deneme ödeme ekranı</strong>
        <p>Bu gerçek bir ödeme değildir. Kartınızdan para çekilmez. Yalnızca deneme ortamında görünür.</p>
        <p>Tutar: {tl(tutar)}</p>
        <div className="odeme-sahte-dugmeler">
          <button type="button" className="btn btn-ana" onClick={() => sahteSonuc('basarili')}>
            Ödemeyi başarılı say
          </button>
          <button type="button" className="btn" onClick={() => sahteSonuc('basarisiz')}>
            Ödemeyi başarısız say
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="odeme-kutu">
      {asama === 'hata' && <p className="odeme-hata" role="alert">{mesaj}</p>}
      <button type="button" className="btn btn-ana" onClick={baslat}>
        {asama === 'hata' ? 'Tekrar dene' : 'Ödemeye geç'}
      </button>
    </div>
  )
}

export default OdemeKutusu

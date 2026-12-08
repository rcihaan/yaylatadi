import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import { whatsappLink, telLink, mailLink, instagramLink } from '../utils/iletisim'
import './About.css'
import './Contact.css'

function Contact() {
  useSayfaBasligi('İletişim | YaylaTadı', 'YaylaTadı ile iletişime geçin.')

  const ayar = useSiteSettings()
  const wa = whatsappLink(ayar.contact_whatsapp, 'Merhaba, YaylaTadı kataloğundan yazıyorum.')
  const tel = telLink(ayar.contact_phone)
  const mail = mailLink(ayar.contact_email)
  const insta = instagramLink(ayar.contact_instagram)
  const bilgiVar = wa || tel || mail || insta

  const [ad, setAd] = useState('')
  const [iletisim, setIletisim] = useState('')
  const [mesaj, setMesaj] = useState('')
  const [tuzak, setTuzak] = useState('') // botlar doldurur, insanlar görmez
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [tamam, setTamam] = useState(false)

  // Sayfa açıldığı an (çok hızlı gönderimleri yakalamak için)
  const acilis = useRef(0)
  useEffect(() => {
    acilis.current = Date.now()
  }, [])

  const gonder = async (e) => {
    e.preventDefault()
    setHata('')

    const a = ad.trim()
    const i = iletisim.trim()
    const m = mesaj.trim()

    if (!a) return setHata('Lütfen adınızı yazın.')
    if (i.length < 3) return setHata('Size dönüş yapabilmemiz için telefon veya e-posta yazın.')
    if (m.length < 5) return setHata('Lütfen mesajınızı yazın.')

    // Tuzak alan doluysa mesajı sessizce yok say
    if (tuzak) {
      setTamam(true)
      return
    }

    // Sayfa açılır açılmaz gönderilen formlar çoğunlukla botlardır
    if (Date.now() - acilis.current < 3000) {
      return setHata('Lütfen birkaç saniye bekleyip tekrar deneyin.')
    }

    setGonderiliyor(true)
    const { error } = await supabase
      .from('contact_messages')
      .insert({ name: a, contact: i, message: m })
    setGonderiliyor(false)

    if (error) {
      if ((error.message || '').includes('Cok fazla')) {
        return setHata(
          'Kısa sürede çok fazla mesaj alındı. Lütfen biraz sonra tekrar deneyin ya da WhatsApp üzerinden yazın.'
        )
      }
      return setHata(
        'Mesajınız gönderilemedi. Lütfen biraz sonra tekrar deneyin ya da WhatsApp üzerinden yazın.'
      )
    }

    setAd('')
    setIletisim('')
    setMesaj('')
    setTamam(true)
  }

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">İletişim</span>
          <h1>Bize ulaşın.</h1>
        </div>
      </header>

      <section className="bolum">
        <div className="iletisim-grid">
          <div className="iletisim-bilgi">
            <h2>İletişim bilgileri</h2>

            {!bilgiVar && (
              <p className="iletisim-bos">
                İletişim bilgilerimiz yakında burada olacak. Şimdilik formu kullanabilirsiniz.
              </p>
            )}

            {wa && (
              <a className="btn btn-ana iletisim-wa" href={wa} target="_blank" rel="noreferrer">
                WhatsApp ile yazın
              </a>
            )}

            <dl className="iletisim-liste">
              {tel && (
                <div>
                  <dt>Telefon</dt>
                  <dd><a href={tel}>{ayar.contact_phone}</a></dd>
                </div>
              )}
              {mail && (
                <div>
                  <dt>E-posta</dt>
                  <dd><a href={mail}>{ayar.contact_email}</a></dd>
                </div>
              )}
              {insta && (
                <div>
                  <dt>Instagram</dt>
                  <dd>
                    <a href={insta} target="_blank" rel="noreferrer">
                      {ayar.contact_instagram}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="iletisim-form-kutu">
            <h2>Mesaj gönderin</h2>

            {tamam ? (
              <div className="iletisim-tamam" role="status">
                <h3>Mesajınız bize ulaştı.</h3>
                <p>Teşekkür ederiz. En kısa sürede size dönüş yapacağız.</p>
                <button className="btn btn-ikinci" onClick={() => setTamam(false)}>
                  Yeni mesaj yaz
                </button>
              </div>
            ) : (
              <form className="iletisim-form" onSubmit={gonder} noValidate>
                <label>
                  Adınız
                  <input
                    value={ad}
                    onChange={(e) => setAd(e.target.value)}
                    maxLength={100}
                    autoComplete="name"
                  />
                </label>

                <label>
                  Telefon veya e-posta
                  <input
                    value={iletisim}
                    onChange={(e) => setIletisim(e.target.value)}
                    maxLength={150}
                    autoComplete="email"
                  />
                </label>

                <label>
                  Mesajınız
                  <textarea
                    rows={5}
                    value={mesaj}
                    onChange={(e) => setMesaj(e.target.value)}
                    maxLength={2000}
                  />
                </label>

                {/* Bot tuzağı: insanlara görünmez */}
                <div className="tuzak" aria-hidden="true">
                  <label>
                    Web sitesi
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={tuzak}
                      onChange={(e) => setTuzak(e.target.value)}
                    />
                  </label>
                </div>

                <small>
                  Bilgileriniz yalnızca size dönüş yapmak için kullanılır.{' '}
                  <Link to="/aydinlatma">Aydınlatma Metni</Link>
                </small>

                {hata && <p className="login-hata">{hata}</p>}

                <button type="submit" className="btn btn-ana" disabled={gonderiliyor}>
                  {gonderiliyor ? 'Gönderiliyor...' : 'Gönder'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

export default Contact

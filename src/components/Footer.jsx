import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { whatsappLink, telLink, mailLink, instagramLink } from '../utils/iletisim'
import './Footer.css'

// Açılır bölüm: başlığın yanında + işareti, tıklayınca içerik açılır
function Bolum({ id, baslik, acik, onToggle, children }) {
  return (
    <div className={`footer-bolum ${acik ? 'acik' : ''}`}>
      <h4>
        <button
          type="button"
          className="footer-bolum-dugme"
          onClick={() => onToggle(id)}
          aria-expanded={acik}
          aria-controls={`footer-${id}`}
        >
          <span>{baslik}</span>
          <span className="footer-arti" aria-hidden="true" />
        </button>
      </h4>

      <div className="footer-panel" id={`footer-${id}`} role="region" aria-label={baslik}>
        <div className="footer-panel-ic">{children}</div>
      </div>
    </div>
  )
}

function Footer() {
  const ayar = useSiteSettings()
  const [acik, setAcik] = useState({})
  const degistir = (id) => setAcik((o) => ({ ...o, [id]: !o[id] }))

  const wa = whatsappLink(ayar.contact_whatsapp, 'Merhaba, YaylaTadı kataloğundan yazıyorum.')
  const tel = telLink(ayar.contact_phone)
  const mail = mailLink(ayar.contact_email)
  const insta = instagramLink(ayar.contact_instagram)
  const iletisimVar = wa || tel || mail || insta

  return (
    <footer className="footer">
      <div className="footer-ic" data-nosnippet>
        <div className="footer-marka">
          <img src="/logo.png" alt="YaylaTadı logosu" />
          <div>
            <strong>YaylaTadı</strong>
            <p>{ayar.footer_text}</p>
          </div>
        </div>

        <div className="footer-bolumler">
          <Bolum id="alisveris" baslik="Alışveriş" acik={!!acik.alisveris} onToggle={degistir}>
            <ul>
              <li><Link to="/urunler">Ürünler</Link></li>
              <li><Link to="/kategoriler">Kategoriler</Link></li>
              <li><Link to="/favoriler">Favorilerim</Link></li>
              {ayar.shop_enabled && <li><Link to="/sepet">Sepetim</Link></li>}
            </ul>
          </Bolum>

          <Bolum id="hizmetler" baslik="Müşteri Hizmetleri" acik={!!acik.hizmetler} onToggle={degistir}>
            <ul>
              <li><Link to="/iletisim">İletişim</Link></li>
              <li><Link to="/iade-teslimat">İade ve Teslimat</Link></li>
              <li><Link to="/mesafeli-satis">Mesafeli Satış Sözleşmesi</Link></li>
              <li><Link to="/on-bilgilendirme">Ön Bilgilendirme</Link></li>
            </ul>
          </Bolum>

          <Bolum id="kurumsal" baslik="Kurumsal" acik={!!acik.kurumsal} onToggle={degistir}>
            <ul>
              <li><Link to="/hakkimizda">Hakkımızda</Link></li>
              <li><Link to="/aydinlatma">Aydınlatma Metni</Link></li>
            </ul>
          </Bolum>

          {iletisimVar && (
            <Bolum id="iletisim" baslik="İletişim" acik={!!acik.iletisim} onToggle={degistir}>
              <ul>
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noreferrer">WhatsApp ile yazın</a>
                  </li>
                )}
                {tel && <li><a href={tel}>{ayar.contact_phone}</a></li>}
                {mail && <li><a href={mail}>{ayar.contact_email}</a></li>}
                {insta && (
                  <li>
                    <a href={insta} target="_blank" rel="noreferrer">{ayar.contact_instagram}</a>
                  </li>
                )}
              </ul>
            </Bolum>
          )}
        </div>
      </div>

      <p className="footer-telif">
        © {new Date().getFullYear()} YaylaTadı. Tüm hakları saklıdır.
      </p>
    </footer>
  )
}

export default Footer

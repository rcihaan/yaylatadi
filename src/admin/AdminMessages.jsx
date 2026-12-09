import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mailLink, telLink } from '../utils/iletisim'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './OrderAdmin.css'

const tarih = (t) =>
  new Date(t).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })

function AdminMessages() {
  const [mesajlar, setMesajlar] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [filtre, setFiltre] = useState('hepsi')
  const [arama, setArama] = useState('')
  const [acik, setAcik] = useState({})
  const [silinecek, setSilinecek] = useState(null)
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildir = (mesaj, tur = 'basari') => setBildirim({ mesaj, tur })
  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  useEffect(() => {
    let iptal = false
    supabase
      .from('contact_messages')
      .select('id, name, contact, message, is_read, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (iptal) return
        if (error) setHata(error.message)
        else setMesajlar(data)
        setYukleniyor(false)
      })
    return () => {
      iptal = true
    }
  }, [])

  const okunduAyarla = async (m, deger) => {
    const { error } = await supabase.from('contact_messages').update({ is_read: deger }).eq('id', m.id)
    if (error) return bildir('Güncellenemedi: ' + error.message, 'hata')
    setMesajlar((liste) => liste.map((x) => (x.id === m.id ? { ...x, is_read: deger } : x)))
  }

  // Mesajı açınca okunmamışsa otomatik okundu olur
  const ac = (m) => {
    const acilacak = !acik[m.id]
    setAcik((o) => ({ ...o, [m.id]: acilacak }))
    if (acilacak && !m.is_read) okunduAyarla(m, true)
  }

  const silOnayli = async () => {
    const m = silinecek
    setSilinecek(null)

    const { error } = await supabase.from('contact_messages').delete().eq('id', m.id)
    if (error) return bildir('Silinemedi: ' + error.message, 'hata')

    setMesajlar((liste) => liste.filter((x) => x.id !== m.id))
    bildir('Mesaj silindi ✓')
  }

  const okunmamis = mesajlar.filter((m) => !m.is_read).length

  const a = arama.trim().toLocaleLowerCase('tr-TR')
  const gorunen = mesajlar.filter((m) => {
    if (filtre === 'okunmamis' && m.is_read) return false
    if (!a) return true
    return (
      m.name.toLocaleLowerCase('tr-TR').includes(a) ||
      m.contact.toLocaleLowerCase('tr-TR').includes(a) ||
      m.message.toLocaleLowerCase('tr-TR').includes(a)
    )
  })

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Mesajlar</h1>
      </div>

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <div className="o-araclar">
        <input
          className="arama"
          placeholder="Ad, iletişim bilgisi ya da mesajda ara..."
          value={arama}
          onChange={(e) => setArama(e.target.value)}
        />

        <div className="o-filtre">
          <button
            className={`filtre-btn ${filtre === 'hepsi' ? 'secili' : ''}`}
            onClick={() => setFiltre('hepsi')}
          >
            Tümü ({mesajlar.length})
          </button>
          <button
            className={`filtre-btn ${filtre === 'okunmamis' ? 'secili' : ''}`}
            onClick={() => setFiltre('okunmamis')}
          >
            Okunmamış ({okunmamis})
          </button>
        </div>
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && !hata && mesajlar.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz mesaj yok. İletişim formundan gelen mesajlar burada listelenir.</p>
        </div>
      )}
      {!yukleniyor && mesajlar.length > 0 && gorunen.length === 0 && <p>Filtrelere uygun mesaj yok.</p>}

      {gorunen.length > 0 && (
        <ul className="o-liste">
          {gorunen.map((m) => {
            const link = mailLink(m.contact) || telLink(m.contact)
            const acikMi = !!acik[m.id]

            return (
              <li key={m.id} className={`o-kart ${m.is_read ? '' : 'dikkat'}`}>
                <button type="button" className="o-baslik" onClick={() => ac(m)} aria-expanded={acikMi}>
                  <span className="o-sol">
                    <strong>{m.name}</strong>
                    {!m.is_read && <span className="etiket">Yeni</span>}
                    <small>{m.contact}</small>
                  </span>
                  <span className="o-sag">
                    <small>{tarih(m.created_at)}</small>
                  </span>
                  {!acikMi && (
                    <span className="o-ozet">
                      {m.message.length > 110 ? m.message.slice(0, 110) + '…' : m.message}
                    </span>
                  )}
                </button>

                {acikMi && (
                  <div className="o-detay">
                    <p className="o-mesaj">{m.message}</p>

                    <div className="islemler">
                      {link && (
                        <a className="o-yanitla" href={link}>
                          {link.startsWith('mailto:') ? 'E-postayla yanıtla' : 'Ara'}
                        </a>
                      )}
                      <button onClick={() => okunduAyarla(m, !m.is_read)}>
                        {m.is_read ? 'Okunmadı işaretle' : 'Okundu işaretle'}
                      </button>
                      <button className="tehlike" onClick={() => setSilinecek(m)}>Sil</button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {silinecek && (
        <ConfirmDialog
          baslik="Mesajı sil"
          mesaj={`${silinecek.name} adlı kişinin mesajı kalıcı olarak silinecek. Bu işlem geri alınamaz.`}
          onOnay={silOnayli}
          onIptal={() => setSilinecek(null)}
        />
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminMessages

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mailLink, telLink } from '../utils/iletisim'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './AdminMessages.css'

function AdminMessages() {
  const [mesajlar, setMesajlar] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [filtre, setFiltre] = useState('hepsi')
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

  const okunduDegistir = async (m) => {
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: !m.is_read })
      .eq('id', m.id)

    if (error) return bildir('Güncellenemedi: ' + error.message, 'hata')
    setMesajlar((liste) => liste.map((x) => (x.id === m.id ? { ...x, is_read: !x.is_read } : x)))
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
  const gorunen = mesajlar.filter((m) => filtre === 'hepsi' || !m.is_read)

  const iletisimLinki = (metin) => mailLink(metin) || telLink(metin)

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Mesajlar</h1>
      </div>

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <div className="mesaj-araclar">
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

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && !hata && mesajlar.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz mesaj yok. İletişim formundan gelen mesajlar burada listelenir.</p>
        </div>
      )}
      {!yukleniyor && mesajlar.length > 0 && gorunen.length === 0 && <p>Okunmamış mesaj yok.</p>}

      <div className="mesaj-liste">
        {gorunen.map((m) => {
          const link = iletisimLinki(m.contact)
          return (
            <article key={m.id} className={`mesaj ${m.is_read ? '' : 'okunmamis'}`}>
              <div className="mesaj-ust">
                <div>
                  <strong>{m.name}</strong>
                  {!m.is_read && <span className="etiket">Yeni</span>}
                  <br />
                  {link ? <a href={link}>{m.contact}</a> : <span>{m.contact}</span>}
                </div>
                <small>
                  {new Date(m.created_at).toLocaleString('tr-TR', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </small>
              </div>

              <p className="mesaj-metin">{m.message}</p>

              <div className="islemler">
                <button onClick={() => okunduDegistir(m)}>
                  {m.is_read ? 'Okunmadı işaretle' : 'Okundu işaretle'}
                </button>
                <button className="tehlike" onClick={() => setSilinecek(m)}>Sil</button>
              </div>
            </article>
          )
        })}
      </div>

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

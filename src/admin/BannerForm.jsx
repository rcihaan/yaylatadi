import { useState } from 'react'
import { baglantiTuru } from '../utils/baglanti'
import ImageUpload from './ImageUpload'
import ConfirmDialog from './ConfirmDialog'

const bos = (d) => (d ?? '').trim() || null

function BannerForm({ banner, onKaydet, onIptal, kaydediliyor, hata }) {
  const [baslik, setBaslik] = useState(banner?.title ?? '')
  const [altyazi, setAltyazi] = useState(banner?.subtitle ?? '')
  const [dugme, setDugme] = useState(banner?.button_text ?? '')
  const [baglanti, setBaglanti] = useState(banner?.link_url ?? '')
  const [aktif, setAktif] = useState(banner?.is_active ?? true)

  const [masaDosya, setMasaDosya] = useState(null)
  const [masaKaldir, setMasaKaldir] = useState(false)
  const [mobilDosya, setMobilDosya] = useState(null)
  const [mobilKaldir, setMobilKaldir] = useState(false)

  const [yerelHata, setYerelHata] = useState('')
  const [vazgecOnay, setVazgecOnay] = useState(false)

  const degisti =
    baslik !== (banner?.title ?? '') ||
    altyazi !== (banner?.subtitle ?? '') ||
    dugme !== (banner?.button_text ?? '') ||
    baglanti !== (banner?.link_url ?? '') ||
    aktif !== (banner?.is_active ?? true) ||
    !!masaDosya ||
    masaKaldir ||
    !!mobilDosya ||
    mobilKaldir

  const vazgec = () => {
    if (degisti) setVazgecOnay(true)
    else onIptal()
  }

  const gonder = (e) => {
    e.preventDefault()
    setYerelHata('')

    if (!baslik.trim()) return setYerelHata('Başlık boş olamaz.')
    if (baglanti.trim() && !baglantiTuru(baglanti)) {
      return setYerelHata(
        'Bağlantı "/" ile başlayan site içi bir adres (örn. /urunler) ya da "https://" ile başlayan bir adres olmalı.'
      )
    }

    onKaydet(
      {
        title: baslik.trim(),
        subtitle: bos(altyazi),
        button_text: bos(dugme),
        link_url: bos(baglanti),
        is_active: aktif,
      },
      { dosya: masaDosya, kaldir: masaKaldir },
      { dosya: mobilDosya, kaldir: mobilKaldir }
    )
  }

  return (
    <form className="admin-kutu form" onSubmit={gonder}>
      <h3>{banner ? 'Banner düzenle' : 'Yeni banner'}</h3>

      <label>
        Başlık *
        <input value={baslik} onChange={(e) => setBaslik(e.target.value)} maxLength={120} required />
      </label>

      <label>
        Kısa metin
        <textarea rows={2} value={altyazi} onChange={(e) => setAltyazi(e.target.value)} maxLength={300} />
      </label>

      <label>
        Bağlantı
        <input
          value={baglanti}
          onChange={(e) => setBaglanti(e.target.value)}
          maxLength={300}
          placeholder="örn. /urunler ya da /urunler?kategori=fermente-sirkeler"
        />
        <small>Boşsa banner'da buton görünmez.</small>
      </label>

      <label>
        Buton yazısı
        <input
          value={dugme}
          onChange={(e) => setDugme(e.target.value)}
          maxLength={40}
          placeholder="Boşsa 'Keşfet' yazılır"
        />
      </label>

      <p className="gorsel-etiket">Masaüstü görseli (önerilen 1600 × 640)</p>
      <ImageUpload
        mevcutUrl={banner?.image_url}
        dosya={masaDosya}
        kaldir={masaKaldir}
        onDosya={(d) => {
          setMasaDosya(d)
          setMasaKaldir(false)
        }}
        onKaldir={() => {
          setMasaDosya(null)
          setMasaKaldir(true)
        }}
        onHata={setYerelHata}
      />

      <p className="gorsel-etiket">Telefon görseli (isteğe bağlı, önerilen 900 × 1100)</p>
      <ImageUpload
        mevcutUrl={banner?.mobile_image_url}
        dosya={mobilDosya}
        kaldir={mobilKaldir}
        onDosya={(d) => {
          setMobilDosya(d)
          setMobilKaldir(false)
        }}
        onKaldir={() => {
          setMobilDosya(null)
          setMobilKaldir(true)
        }}
        onHata={setYerelHata}
      />
      <small>
        Görsel yüklemezsen banner, marka renginde zemin ve metinle görünür. Telefon görseli
        yoksa masaüstü görseli kırpılarak kullanılır. Yazıyı görselin içine gömme, metni yukarıdaki
        alanlara yaz.
      </small>

      <div className="form-secenekler">
        <label className="onay">
          <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
          Yayında (kapalıysa sitede görünmez)
        </label>
      </div>

      {(yerelHata || hata) && <p className="login-hata">{yerelHata || hata}</p>}

      <div className="form-butonlar">
        <button type="submit" className="btn btn-ana" disabled={kaydediliyor}>
          {kaydediliyor ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
        <button type="button" className="btn btn-ikinci" onClick={vazgec} disabled={kaydediliyor}>
          Vazgeç
        </button>
      </div>

      {vazgecOnay && (
        <ConfirmDialog
          baslik="Değişiklikler kaydedilmedi"
          mesaj="Yaptığın değişiklikler kaybolacak. Çıkmak istediğine emin misin?"
          onayMetni="Evet, çık"
          onOnay={onIptal}
          onIptal={() => setVazgecOnay(false)}
        />
      )}
    </form>
  )
}

export default BannerForm

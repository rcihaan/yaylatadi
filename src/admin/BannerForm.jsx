import { useMemo, useState } from 'react'
import { baglantiTuru } from '../utils/baglanti'
import ImageUpload from './ImageUpload'
import GorselKadraj from './GorselKadraj'
import ConfirmDialog from './ConfirmDialog'
import './AdminProducts.css'
import './ProductAdmin.css'

const bos = (d) => (d ?? '').trim() || null

function BannerForm({ banner, onKaydet, onIptal, kaydediliyor, hata, varsayilanYer = 'hero' }) {
  const [yer, setYer] = useState(banner?.placement ?? varsayilanYer)
  const [baslik, setBaslik] = useState(banner?.title ?? '')
  const [altyazi, setAltyazi] = useState(banner?.subtitle ?? '')
  const [dugme, setDugme] = useState(banner?.button_text ?? '')
  const [baglanti, setBaglanti] = useState(banner?.link_url ?? '')
  const [aktif, setAktif] = useState(banner?.is_active ?? true)

  const [masaDosya, setMasaDosya] = useState(null)
  const [masaKaldir, setMasaKaldir] = useState(false)
  const [mobilDosya, setMobilDosya] = useState(null)
  const [mobilKaldir, setMobilKaldir] = useState(false)
  const [kadraj, setKadraj] = useState({
    x: banner?.image_focus_x ?? 50,
    y: banner?.image_focus_y ?? 50,
    yakin: Number(banner?.image_zoom ?? 1),
  })
  const [mkadraj, setMkadraj] = useState({
    x: banner?.mobile_focus_x ?? 50,
    y: banner?.mobile_focus_y ?? 50,
    yakin: Number(banner?.mobile_zoom ?? 1),
  })
  const mobilOnizleme = useMemo(() => (mobilDosya ? URL.createObjectURL(mobilDosya) : ''), [mobilDosya])
  const mobilUrl = mobilOnizleme || (mobilKaldir ? '' : banner?.mobile_image_url ?? '')
  const masaOnizleme = useMemo(() => (masaDosya ? URL.createObjectURL(masaDosya) : ''), [masaDosya])
  const kadrajUrl = masaOnizleme || (masaKaldir ? '' : banner?.image_url ?? '')

  const [yerelHata, setYerelHata] = useState('')
  const [vazgecOnay, setVazgecOnay] = useState(false)

  const degisti =
    yer !== (banner?.placement ?? varsayilanYer) ||
    baslik !== (banner?.title ?? '') ||
    altyazi !== (banner?.subtitle ?? '') ||
    dugme !== (banner?.button_text ?? '') ||
    baglanti !== (banner?.link_url ?? '') ||
    aktif !== (banner?.is_active ?? true) ||
    !!masaDosya ||
    masaKaldir ||
    kadraj.x !== (banner?.image_focus_x ?? 50) ||
    kadraj.y !== (banner?.image_focus_y ?? 50) ||
    kadraj.yakin !== Number(banner?.image_zoom ?? 1) ||
    !!mobilDosya ||
    mobilKaldir ||
    mkadraj.x !== (banner?.mobile_focus_x ?? 50) ||
    mkadraj.y !== (banner?.mobile_focus_y ?? 50) ||
    mkadraj.yakin !== Number(banner?.mobile_zoom ?? 1)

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
        placement: yer,
        title: baslik.trim(),
        subtitle: bos(altyazi),
        button_text: bos(dugme),
        link_url: bos(baglanti),
        is_active: aktif,
        image_focus_x: Math.round(kadraj.x),
        image_focus_y: Math.round(kadraj.y),
        image_zoom: kadraj.yakin,
        mobile_focus_x: Math.round(mkadraj.x),
        mobile_focus_y: Math.round(mkadraj.y),
        mobile_zoom: mkadraj.yakin,
      },
      { dosya: masaDosya, kaldir: masaKaldir },
      yer === 'hero' ? { dosya: mobilDosya, kaldir: mobilKaldir } : { dosya: null, kaldir: false }
    )
  }

  const duo = yer === 'duo'

  return (
    <form className="admin-kutu form pf" onSubmit={gonder}>
      <div className="pf-ust">
        <h3>{banner ? 'Banner düzenle' : 'Yeni banner'}</h3>
      </div>

      <div className="pf-icerik">
        <label>
          Yer
          <select value={yer} onChange={(e) => setYer(e.target.value)}>
            <option value="hero">Ana slider (sayfanın en üstü)</option>
            <option value="duo">İnce banner (Neden YaylaTadı'nın üstü)</option>
          </select>
        </label>

        <label>
          Başlık *
          <input value={baslik} onChange={(e) => setBaslik(e.target.value)} maxLength={120} />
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

        <p className="gorsel-etiket">Görsel (önerilen {duo ? '1200 × 300' : '1600 × 534'})</p>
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

        <GorselKadraj
          url={kadrajUrl}
          oran={duo ? '4 / 1' : '3 / 1'}
          x={kadraj.x}
          y={kadraj.y}
          yakin={kadraj.yakin}
          onDegis={setKadraj}
        />

        {!duo && (
          <>
            <p className="gorsel-etiket">
              Telefon görseli (isteğe bağlı, önerilen 900 × 600). Yüklemezsen yukarıdaki görsel telefonda da kullanılır.
            </p>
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
            <GorselKadraj
              url={mobilUrl}
              oran="39 / 25"
              x={mkadraj.x}
              y={mkadraj.y}
              yakin={mkadraj.yakin}
              onDegis={setMkadraj}
              baslik="Telefon kadrajı"
              not="Telefonda yazı görselin alt kısmına gelir, ürünü üst kısma koy."
            />
          </>
        )}

        <small>
          Görsel yüklemezsen banner, marka renginde zemin ve metinle görünür. Önemli içeriği görselin
          sağ yarısına ve dikeyde ortasına koy; solu yazı için boş bırak. Yazıyı görselin içine gömme, metni yukarıdaki alanlara yaz.
        </small>

        <div className="pf-secenekler">
          <label className="onay">
            <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
            Yayında (kapalıysa sitede görünmez)
          </label>
        </div>
      </div>

      {(yerelHata || hata) && <p className="login-hata pf-hata">{yerelHata || hata}</p>}

      <div className="pf-kaydet">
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

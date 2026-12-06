import { useState } from 'react'
import { slugOlustur } from '../utils/slug'
import ImageUpload from './ImageUpload'
import ConfirmDialog from './ConfirmDialog'

function CategoryForm({ kategori, onKaydet, onIptal, kaydediliyor, hata }) {
  const duzenleme = !!kategori

  const [ad, setAd] = useState(kategori?.name ?? '')
  const [slug, setSlug] = useState(kategori?.slug ?? '')
  const [slugElle, setSlugElle] = useState(false)
  const [aciklama, setAciklama] = useState(kategori?.description ?? '')
  const [aktif, setAktif] = useState(kategori?.is_active ?? true)
  const [gorselDosya, setGorselDosya] = useState(null)
  const [gorselKaldir, setGorselKaldir] = useState(false)
  const [yerelHata, setYerelHata] = useState('')
  const [vazgecOnay, setVazgecOnay] = useState(false)

  const degisti =
    ad !== (kategori?.name ?? '') ||
    aciklama !== (kategori?.description ?? '') ||
    aktif !== (kategori?.is_active ?? true) ||
    !!gorselDosya ||
    gorselKaldir ||
    (!duzenleme && slug !== '')

  const vazgec = () => {
    if (degisti) setVazgecOnay(true)
    else onIptal()
  }
  const adDegisti = (e) => {
    const yeni = e.target.value
    setAd(yeni)
    if (!duzenleme && !slugElle) setSlug(slugOlustur(yeni))
  }

  const gonder = (e) => {
    e.preventDefault()
    setYerelHata('')

    const temizAd = ad.trim()
    const temizSlug = slugOlustur(slug)

    if (!temizAd) return setYerelHata('Kategori adı boş olamaz.')
    if (!temizSlug) return setYerelHata('Kategori adresi (slug) boş olamaz.')

    onKaydet(
      {
        name: temizAd,
        slug: temizSlug,
        description: aciklama.trim() || null,
        is_active: aktif,
      },
      { dosya: gorselDosya, kaldir: gorselKaldir }
    )
  }

  return (
    <form className="admin-kutu form" onSubmit={gonder}>
      <h3>{duzenleme ? 'Kategoriyi düzenle' : 'Yeni kategori ekle'}</h3>

      <label>
        Kategori adı *
        <input value={ad} onChange={adDegisti} maxLength={100} required />
      </label>

      <label>
        Kategori adresi (slug) *
        <input
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value)
            setSlugElle(true)
          }}
          disabled={duzenleme}
          maxLength={100}
          required
        />
        <small>
          {duzenleme
            ? 'Bağlantılar bozulmasın diye kategori oluşturulduktan sonra değiştirilemez.'
            : 'Otomatik üretilir. İstersen değiştirebilirsin, kaydedildikten sonra sabit kalır.'}
        </small>
      </label>

      <ImageUpload
        mevcutUrl={kategori?.image_url}
        dosya={gorselDosya}
        kaldir={gorselKaldir}
        onDosya={(d) => {
          setGorselDosya(d)
          setGorselKaldir(false)
        }}
        onKaldir={() => {
          setGorselDosya(null)
          setGorselKaldir(true)
        }}
        onHata={setYerelHata}
      />

      <label>
        Açıklama
        <textarea rows={4} value={aciklama} onChange={(e) => setAciklama(e.target.value)} />
      </label>

      <div className="form-secenekler">
        <label className="onay">
          <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
          Aktif (sitede görünsün)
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
          {vazgecOnay && (
        <ConfirmDialog
          baslik="Değişiklikler kaydedilmedi"
          mesaj="Yaptığın değişiklikler kaybolacak. Çıkmak istediğine emin misin?"
          onayMetni="Evet, çık"
          onOnay={onIptal}
          onIptal={() => setVazgecOnay(false)}
        />
      )}
          {vazgecOnay && (
        <ConfirmDialog
          baslik="Değişiklikler kaydedilmedi"
          mesaj="Yaptığın değişiklikler kaybolacak. Çıkmak istediğine emin misin?"
          onayMetni="Evet, çık"
          onOnay={onIptal}
          onIptal={() => setVazgecOnay(false)}
        />
      )}
      {vazgecOnay && (
        <ConfirmDialog
          baslik="Değişiklikler kaydedilmedi"
          mesaj="Yaptığın değişiklikler kaybolacak. Çıkmak istediğine emin misin?"
          onayMetni="Evet, çık"
          onOnay={onIptal}
          onIptal={() => setVazgecOnay(false)}
        />
      )}
          {vazgecOnay && (
        <ConfirmDialog
          baslik="Değişiklikler kaydedilmedi"
          mesaj="Yaptığın değişiklikler kaybolacak. Çıkmak istediğine emin misin?"
          onayMetni="Evet, çık"
          onOnay={onIptal}
          onIptal={() => setVazgecOnay(false)}
        />
      )}
    </form>  )
}

export default CategoryForm

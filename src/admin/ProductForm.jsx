import { useState } from 'react'
import ConfirmDialog from './ConfirmDialog'
import { slugOlustur } from '../utils/slug'
import ImageUpload from './ImageUpload'

function ProductForm({ urun, kategoriler, onKaydet, onIptal, kaydediliyor, hata }) {
  const duzenleme = !!urun

  const [ad, setAd] = useState(urun?.name ?? '')
  const [slug, setSlug] = useState(urun?.slug ?? '')
  const [slugElle, setSlugElle] = useState(false)
  const [aciklama, setAciklama] = useState(urun?.description ?? '')
  const [fiyat, setFiyat] = useState(urun?.price ?? '')
  const [kategoriId, setKategoriId] = useState(urun?.category_id ?? '')
  const [aktif, setAktif] = useState(urun?.is_active ?? true)
  const [oneCikan, setOneCikan] = useState(urun?.is_featured ?? false)
  const [gorselDosya, setGorselDosya] = useState(null)
  const [gorselKaldir, setGorselKaldir] = useState(false)
  const [yerelHata, setYerelHata] = useState('')
  const [vazgecOnay, setVazgecOnay] = useState(false)

  const degisti =
    ad !== (urun?.name ?? '') ||
    aciklama !== (urun?.description ?? '') ||
    String(fiyat) !== String(urun?.price ?? '') ||
    kategoriId !== (urun?.category_id ?? '') ||
    aktif !== (urun?.is_active ?? true) ||
    oneCikan !== (urun?.is_featured ?? false) ||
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

    if (!temizAd) return setYerelHata('Ürün adı boş olamaz.')
    if (!temizSlug) return setYerelHata('Ürün adresi (slug) boş olamaz.')

    let fiyatSayi = null
    if (String(fiyat).trim() !== '') {
      fiyatSayi = Number(String(fiyat).replace(',', '.'))
      if (Number.isNaN(fiyatSayi) || fiyatSayi < 0) {
        return setYerelHata('Fiyat geçerli bir sayı olmalı (örn. 125,50).')
      }
    }

    onKaydet(
      {
        name: temizAd,
        slug: temizSlug,
        description: aciklama.trim() || null,
        price: fiyatSayi,
        category_id: kategoriId || null,
        is_active: aktif,
        is_featured: oneCikan,
      },
      { dosya: gorselDosya, kaldir: gorselKaldir }
    )
  }

  return (
    <form className="admin-kutu form" onSubmit={gonder}>
      <h3>{duzenleme ? 'Ürünü düzenle' : 'Yeni ürün ekle'}</h3>

      <label>
        Ürün adı *
        <input value={ad} onChange={adDegisti} maxLength={150} required />
      </label>

      <label>
        Ürün adresi (slug) *
        <input
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value)
            setSlugElle(true)
          }}
          disabled={duzenleme}
          maxLength={150}
          required
        />
        <small>
          {duzenleme
            ? 'QR kodlar bozulmasın diye ürün oluşturulduktan sonra değiştirilemez.'
            : 'Otomatik üretilir. İstersen değiştirebilirsin, kaydedildikten sonra sabit kalır.'}
        </small>
      </label>

      <ImageUpload
        mevcutUrl={urun?.image_url}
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
        Kategori
        <select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)}>
          <option value="">Kategorisiz</option>
          {kategoriler.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
              {k.is_active ? '' : ' (pasif)'}
            </option>
          ))}
        </select>
      </label>

      <label>
        Fiyat (₺) — boş bırakılabilir
        <input
          value={fiyat}
          onChange={(e) => setFiyat(e.target.value)}
          inputMode="decimal"
          placeholder="örn. 125,50"
        />
      </label>

      <label>
        Açıklama
        <textarea rows={5} value={aciklama} onChange={(e) => setAciklama(e.target.value)} />
      </label>

      <div className="form-secenekler">
        <label className="onay">
          <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
          Aktif (sitede görünsün)
        </label>
        <label className="onay">
          <input type="checkbox" checked={oneCikan} onChange={(e) => setOneCikan(e.target.checked)} />
          Öne çıkan ürün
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

export default ProductForm

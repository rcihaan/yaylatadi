import { useState } from 'react'
import { slugOlustur } from '../utils/slug'
import ImageUpload from './ImageUpload'
import GalleryUpload from './GalleryUpload'
import ConfirmDialog from './ConfirmDialog'

const bos = (d) => (d ?? '').trim() || null

function ProductForm({ urun, galeri = [], kategoriler, onKaydet, onIptal, kaydediliyor, hata }) {
  const duzenleme = !!urun

  const [ad, setAd] = useState(urun?.name ?? '')
  const [slug, setSlug] = useState(urun?.slug ?? '')
  const [slugElle, setSlugElle] = useState(false)
  const [kisa, setKisa] = useState(urun?.short_description ?? '')
  const [aciklama, setAciklama] = useState(urun?.description ?? '')
  const [icerik, setIcerik] = useState(urun?.ingredients ?? '')
  const [hacim, setHacim] = useState(urun?.volume ?? '')
  const [saklama, setSaklama] = useState(urun?.storage_info ?? '')
  const [kullanim, setKullanim] = useState(urun?.usage_info ?? '')
  const [seoBaslik, setSeoBaslik] = useState(urun?.seo_title ?? '')
  const [seoAciklama, setSeoAciklama] = useState(urun?.seo_description ?? '')
  const [fiyat, setFiyat] = useState(urun?.price ?? '')
  const [kategoriId, setKategoriId] = useState(urun?.category_id ?? '')
  const [aktif, setAktif] = useState(urun?.is_active ?? true)
  const [oneCikan, setOneCikan] = useState(urun?.is_featured ?? false)
  const [satisaAcik, setSatisaAcik] = useState(urun?.is_sellable ?? false)
  const [stokta, setStokta] = useState(urun?.in_stock ?? true)
    const [populer, setPopuler] = useState(urun?.is_popular ?? false)
  const [gorselDosya, setGorselDosya] = useState(null)
  const [gorselKaldir, setGorselKaldir] = useState(false)
  const [galeriSilinen, setGaleriSilinen] = useState([])
  const [galeriYeni, setGaleriYeni] = useState([])
  const [yerelHata, setYerelHata] = useState('')
  const [vazgecOnay, setVazgecOnay] = useState(false)

  const degisti =
    ad !== (urun?.name ?? '') ||
    kisa !== (urun?.short_description ?? '') ||
    aciklama !== (urun?.description ?? '') ||
    icerik !== (urun?.ingredients ?? '') ||
    hacim !== (urun?.volume ?? '') ||
    saklama !== (urun?.storage_info ?? '') ||
    kullanim !== (urun?.usage_info ?? '') ||
    seoBaslik !== (urun?.seo_title ?? '') ||
    seoAciklama !== (urun?.seo_description ?? '') ||
    String(fiyat) !== String(urun?.price ?? '') ||
    kategoriId !== (urun?.category_id ?? '') ||
    aktif !== (urun?.is_active ?? true) ||
    oneCikan !== (urun?.is_featured ?? false) ||
    satisaAcik !== (urun?.is_sellable ?? false) ||
    stokta !== (urun?.in_stock ?? true) ||
        populer !== (urun?.is_popular ?? false) ||
    !!gorselDosya ||
    gorselKaldir ||
    galeriSilinen.length > 0 ||
    galeriYeni.length > 0 ||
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

    if (satisaAcik && !(fiyatSayi > 0)) {
      return setYerelHata("Satışa açık ürünün fiyatı girilmiş ve 0'dan büyük olmalı.")
    }

    onKaydet(
      {
        name: temizAd,
        slug: temizSlug,
        short_description: bos(kisa),
        description: bos(aciklama),
        ingredients: bos(icerik),
        volume: bos(hacim),
        storage_info: bos(saklama),
        usage_info: bos(kullanim),
        seo_title: bos(seoBaslik),
        seo_description: bos(seoAciklama),
        price: fiyatSayi,
        category_id: kategoriId || null,
        is_active: aktif,
        is_featured: oneCikan,
        is_sellable: satisaAcik,
        in_stock: stokta,
                is_popular: populer,
      },
      { dosya: gorselDosya, kaldir: gorselKaldir },
      {
        silinecekler: galeri.filter((g) => galeriSilinen.includes(g.id)),
        yeniler: galeriYeni,
      }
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

      <GalleryUpload
        mevcut={galeri}
        silinen={galeriSilinen}
        yeni={galeriYeni}
        onMevcutSil={(id) => setGaleriSilinen((s) => [...s, id])}
        onYeniEkle={(dosyalar) => setGaleriYeni((y) => [...y, ...dosyalar])}
        onYeniKaldir={(i) => setGaleriYeni((y) => y.filter((_, n) => n !== i))}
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
        Kısa açıklama
        <input
          value={kisa}
          onChange={(e) => setKisa(e.target.value)}
          maxLength={160}
          placeholder="Katalog kartında ve ürün başlığının altında görünür"
        />
        <small>{kisa.length}/160</small>
      </label>

      <label>
        Detaylı açıklama
        <textarea rows={6} value={aciklama} onChange={(e) => setAciklama(e.target.value)} />
      </label>

      <label>
        İçerik / hammaddeler
        <textarea rows={3} value={icerik} onChange={(e) => setIcerik(e.target.value)} />
      </label>

      <label>
        Hacim veya ağırlık
        <input
          value={hacim}
          onChange={(e) => setHacim(e.target.value)}
          maxLength={80}
          placeholder="örn. 500 ml"
        />
      </label>

      <label>
        Saklama koşulları
        <textarea rows={2} value={saklama} onChange={(e) => setSaklama(e.target.value)} />
      </label>

      <label>
        Kullanım bilgisi
        <textarea rows={3} value={kullanim} onChange={(e) => setKullanim(e.target.value)} />
        <small>Yalnızca doğrulanmış bilgi yaz. Tıbbi iddia ya da kesin sağlık vaadi yazma.</small>
      </label>

      <label>
        Fiyat (₺, KDV dahil) — katalogda boş bırakılabilir, satışa açık ürünlerde zorunlu
        <input
          value={fiyat}
          onChange={(e) => setFiyat(e.target.value)}
          inputMode="decimal"
          placeholder="örn. 125,50"
        />
      </label>

      <label>
        SEO başlığı
        <input
          value={seoBaslik}
          onChange={(e) => setSeoBaslik(e.target.value)}
          maxLength={70}
          placeholder="Boşsa ürün adı kullanılır"
        />
        <small>{seoBaslik.length}/70</small>
      </label>

      <label>
        SEO açıklaması
        <textarea
          rows={2}
          value={seoAciklama}
          onChange={(e) => setSeoAciklama(e.target.value)}
          maxLength={160}
        />
        <small>{seoAciklama.length}/160. Arama sonuçlarında görünür.</small>
      </label>

      <div className="form-secenekler">
        <label className="onay">
          <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
          Yayında (kapalıysa taslak, sitede görünmez)
        </label>
        <label className="onay">
          <input type="checkbox" checked={oneCikan} onChange={(e) => setOneCikan(e.target.checked)} />
          Öne çıkan ürün
        </label>
        <label className="onay">
          <input type="checkbox" checked={satisaAcik} onChange={(e) => setSatisaAcik(e.target.checked)} />
          Satışa açık (sepete eklenebilir, fiyat gerekli)
        </label>
        <label className="onay">
          <input type="checkbox" checked={stokta} onChange={(e) => setStokta(e.target.checked)} />
          Stokta var
        </label>
        <label className="onay">
          <input type="checkbox" checked={populer} onChange={(e) => setPopuler(e.target.checked)} />
          Ana sayfadaki "Çok tercih edilen" bölümünde göster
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

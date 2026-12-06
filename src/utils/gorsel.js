import { supabase } from '../lib/supabase'

const IZINLI_TIPLER = ['image/jpeg', 'image/png', 'image/webp']
const MAKS_MB = 5
const MAKS_KENAR = 1600

// Dosya uygunsa null, değilse hata metni döner
export function gorselDogrula(dosya) {
  if (!IZINLI_TIPLER.includes(dosya.type)) {
    return 'Yalnızca JPG, PNG veya WebP dosyaları yüklenebilir.'
  }
  if (dosya.size > MAKS_MB * 1024 * 1024) {
    return `Dosya en fazla ${MAKS_MB} MB olabilir.`
  }
  return null
}

// Resmi küçültüp WebP'ye çevirir. Olmazsa orijinal dosyayı kullanır.
function hazirla(dosya) {
  return new Promise((resolve) => {
    const orijinal = {
      blob: dosya,
      tip: dosya.type,
      uzanti: dosya.type === 'image/png' ? 'png' : dosya.type === 'image/webp' ? 'webp' : 'jpg',
    }

    const adres = URL.createObjectURL(dosya)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(adres)
      const oran = Math.min(1, MAKS_KENAR / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * oran)
      canvas.height = Math.round(img.height * oran)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)

      canvas.toBlob(
        (blob) => {
          if (blob && blob.type === 'image/webp') {
            resolve({ blob, tip: 'image/webp', uzanti: 'webp' })
          } else {
            resolve(orijinal)
          }
        },
        'image/webp',
        0.85
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(adres)
      resolve(orijinal)
    }

    img.src = adres
  })
}

// Yükler ve herkese açık adresi döner
export async function gorselYukle(bucket, dosya) {
  const { blob, tip, uzanti } = await hazirla(dosya)
  const yol = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${uzanti}`

  const { error } = await supabase.storage
    .from(bucket)
    .upload(yol, blob, { contentType: tip, cacheControl: '31536000' })
  if (error) throw error

  const { data } = supabase.storage.from(bucket).getPublicUrl(yol)
  return data.publicUrl
}

// Adresi verilen fotoğrafı Storage'dan siler (hata olursa sessizce geçer)
export async function gorselSil(bucket, url) {
  if (!url) return
  try {
    const isaret = `/storage/v1/object/public/${bucket}/`
    const i = url.indexOf(isaret)
    if (i === -1) return
    const yol = decodeURIComponent(url.slice(i + isaret.length).split('?')[0])
    await supabase.storage.from(bucket).remove([yol])
  } catch {
    // silinemeyen dosya kaydetme işlemini engellemesin
  }
}

// Kaydetmeden önce çağrılır: yeni dosya varsa yükler, ne yapılacağını döner
export async function gorselIsle(bucket, eskiUrl, gorsel) {
  if (gorsel.dosya) {
    const yeni = await gorselYukle(bucket, gorsel.dosya)
    return { imageUrl: yeni, yeniYuklenen: yeni, silinecek: eskiUrl }
  }
  if (gorsel.kaldir) {
    return { imageUrl: null, yeniYuklenen: null, silinecek: eskiUrl }
  }
  return { imageUrl: undefined, yeniYuklenen: null, silinecek: null }
}

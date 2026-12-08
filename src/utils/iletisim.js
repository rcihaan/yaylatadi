// Türkiye numaralarını wa.me biçimine çevirir: 0532 123 45 67 -> 905321234567
export function whatsappLink(numara, mesaj) {
  let rakam = (numara || '').replace(/\D/g, '')
  if (!rakam) return null

  if (rakam.startsWith('00')) rakam = rakam.slice(2)
  else if (rakam.startsWith('0')) rakam = '90' + rakam.slice(1)
  else if (rakam.length === 10 && rakam.startsWith('5')) rakam = '90' + rakam

  if (rakam.length < 10 || rakam.length > 15) return null
  return `https://wa.me/${rakam}` + (mesaj ? `?text=${encodeURIComponent(mesaj)}` : '')
}

export function telLink(numara) {
  const t = (numara || '').replace(/[^\d+]/g, '')
  return t.replace(/\D/g, '').length >= 7 ? `tel:${t}` : null
}

export function mailLink(eposta) {
  const m = (eposta || '').trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m) ? `mailto:${m}` : null
}

// "@yaylatadi", "yaylatadi" ya da tam adres kabul eder
export function instagramLink(deger) {
  const d = (deger || '').trim()
  if (!d) return null

  if (/^https?:\/\//i.test(d)) {
    try {
      const u = new URL(d)
      return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
    } catch {
      return null
    }
  }

  const kullanici = d.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, '')
  return kullanici ? `https://instagram.com/${kullanici}` : null
}

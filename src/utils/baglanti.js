// Banner bağlantısı: site içi ('/urunler') ya da https adresi. Başka her şey reddedilir.
export function baglantiTuru(url) {
  const u = (url || '').trim()
  if (!u || u.length > 300) return null
  if (u === '/' || /^\/[^/\\]/.test(u)) return 'ic'
  if (/^https:\/\/[^\s]+$/i.test(u)) return 'dis'
  return null
}

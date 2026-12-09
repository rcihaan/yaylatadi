// Arama metnindeki sorguyu bozabilecek karakterleri temizler
export function aramaTemizle(metin) {
  return (metin || '')
    .replace(/[%,()*\\_"'.:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
}

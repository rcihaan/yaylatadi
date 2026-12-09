// Sözleşme ve bilgilendirme sayfalarında görünen satıcı bilgileri.
// Canlıya almadan önce MUTLAKA gerçek bilgilerle doldur.
export const SATICI = {
  unvan: '', // Ticari unvan (şahıs işletmesiyse ad soyad)
  adres: '', // Tebligat / iade adresi
  vergiDairesi: '',
  vergiNo: '',
  mersis: '', // varsa
  telefon: '',
  eposta: '',
  kargoFirmasi: '', // örn. Yurtiçi Kargo
  kargoyaVerme: '', // örn. 1-3 iş günü içinde kargoya verilir
  iadeKargoNotu: '', // iade kargo bedeline dair eklemek istediğin not
  iadeDisi: [], // iadesi kabul edilmeyecek ürün türleri, örn. ['Ambalajı açılmış gıda ürünleri']
  sonGuncelleme: '', // örn. 20 Ocak 2027
}

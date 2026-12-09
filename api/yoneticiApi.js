import { supabase } from '../lib/supabase'

// Giriş yapmış yöneticinin oturumuyla sunucu fonksiyonunu çağırır
export async function yoneticiApi(yol, govde = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Oturum bulunamadı, tekrar giriş yap.')

  const yanit = await fetch(yol, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(govde),
  })

  const veri = await yanit.json().catch(() => ({}))
  if (!yanit.ok) throw new Error(veri.hata || `İstek başarısız (${yanit.status}).`)
  return veri
}

import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { AuthContext } from './authContext'

async function adminMi(session) {
  if (!session) return false
  const { data } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', session.user.id)
    .maybeSingle()
  return !!data
}

export function AuthProvider({ children }) {
  const [oturum, setOturum] = useState(null)
  const [admin, setAdmin] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    let iptal = false

    async function baslat() {
      const { data } = await supabase.auth.getSession()
      const yetkili = await adminMi(data.session)
      if (iptal) return
      setOturum(data.session)
      setAdmin(yetkili)
      setYukleniyor(false)
    }
    baslat()

    // Başka sekmede çıkış yapılırsa burada da çıkış yap
    const { data: abone } = supabase.auth.onAuthStateChange((olay, session) => {
      if (!session) {
        setOturum(null)
        setAdmin(false)
      }
    })

    return () => {
      iptal = true
      abone.subscription.unsubscribe()
    }
  }, [])

  const girisYap = async (email, sifre) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: sifre })
    if (error) return { hata: 'E-posta veya şifre hatalı.' }

    const yetkili = await adminMi(data.session)
    if (!yetkili) {
      await supabase.auth.signOut()
      return { hata: 'Bu hesabın yönetici yetkisi yok.' }
    }

    setOturum(data.session)
    setAdmin(true)
    return { hata: null }
  }

  const cikisYap = async () => {
    await supabase.auth.signOut()
    setOturum(null)
    setAdmin(false)
  }

  return (
    <AuthContext.Provider value={{ oturum, admin, yukleniyor, girisYap, cikisYap }}>
      {children}
    </AuthContext.Provider>
  )
}

import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './Login.css'

function Login() {
  const { admin, yukleniyor, girisYap } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')
  const [gonderiliyor, setGonderiliyor] = useState(false)

  if (!yukleniyor && admin) return <Navigate to="/admin" replace />

  const gonder = async (e) => {
    e.preventDefault()
    setHata('')
    setGonderiliyor(true)
    const sonuc = await girisYap(email.trim(), sifre)
    setGonderiliyor(false)
    if (sonuc.hata) setHata(sonuc.hata)
    else navigate('/admin', { replace: true })
  }

  return (
    <section className="login-sayfa">
      <form className="login-kutu" onSubmit={gonder}>
        <img src="/logo.png" alt="YAYLATADI" />
        <h1>Yönetici Girişi</h1>

        <label>
          E-posta
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Şifre
          <input
            type="password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {hata && <p className="login-hata">{hata}</p>}

        <button type="submit" className="btn btn-ana" disabled={gonderiliyor}>
          {gonderiliyor ? 'Giriş yapılıyor...' : 'Giriş yap'}
        </button>
      </form>
    </section>
  )
}

export default Login

import { useEffect } from 'react'

function Toast({ mesaj, tur = 'basari', onKapat }) {
  useEffect(() => {
    if (!mesaj) return
    const z = setTimeout(onKapat, tur === 'hata' ? 6000 : 3000)
    return () => clearTimeout(z)
  }, [mesaj, tur, onKapat])

  if (!mesaj) return null

  return (
    <div className={`toast toast-${tur}`} role="status" onClick={onKapat}>
      {mesaj}
    </div>
  )
}

export default Toast

import { useEffect } from 'react'

function ConfirmDialog({ baslik, mesaj, onayMetni = 'Evet, sil', tehlike = true, onOnay, onIptal }) {
  useEffect(() => {
    const tus = (e) => {
      if (e.key === 'Escape') onIptal()
    }
    window.addEventListener('keydown', tus)
    return () => window.removeEventListener('keydown', tus)
  }, [onIptal])

  return (
    <div className="modal-arka" onClick={onIptal} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={baslik}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{baslik}</h3>
        <p>{mesaj}</p>
        <div className="modal-butonlar">
          <button className="btn btn-ikinci" onClick={onIptal} autoFocus>
            Vazgeç
          </button>
          <button
            className={`btn ${tehlike ? 'btn-tehlike' : 'btn-ana'}`}
            onClick={onOnay}
          >
            {onayMetni}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog

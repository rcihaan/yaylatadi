import { useRef, useState } from 'react'
import './GorselKadraj.css'

const sinirla = (n, a, b) => Math.min(b, Math.max(a, n))

// Banner görselini sitede göründüğü oranda gösterir: sürükle = konum, kaydırıcı = yakınlaştırma
function GorselKadraj({ url, oran, x, y, yakin, onDegis, baslik = 'Kadraj: görseli sürükleyip yakınlaştır', not }) {
  const kutu = useRef(null)
  const son = useRef(null)
  const [boyut, setBoyut] = useState(null)
  const [tutuyor, setTutuyor] = useState(false)

  const basla = (e) => {
    son.current = { x: e.clientX, y: e.clientY }
    setTutuyor(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const hareket = (e) => {
    if (!son.current || !boyut) return
    const r = kutu.current.getBoundingClientRect()
    const s = Math.max(r.width / boyut.w, r.height / boyut.h)
    // Odak noktasının kayabileceği toplam mesafe (piksel)
    const yolX = boyut.w * s - r.width + r.width * (yakin - 1)
    const yolY = boyut.h * s - r.height + r.height * (yakin - 1)
    const dx = e.clientX - son.current.x
    const dy = e.clientY - son.current.y
    son.current = { x: e.clientX, y: e.clientY }
    onDegis({
      x: yolX > 1 ? sinirla(x - (dx * 100) / yolX, 0, 100) : x,
      y: yolY > 1 ? sinirla(y - (dy * 100) / yolY, 0, 100) : y,
      yakin,
    })
  }

  const birak = () => {
    son.current = null
    setTutuyor(false)
  }

  if (!url) return null

  const sifirli = x === 50 && y === 50 && yakin === 1

  return (
    <div className="kadraj">
      <p className="gorsel-etiket">{baslik}</p>
      <div
        ref={kutu}
        className={`kadraj-kutu ${tutuyor ? 'tut' : ''}`}
        style={{ aspectRatio: oran }}
        onPointerDown={basla}
        onPointerMove={hareket}
        onPointerUp={birak}
        onPointerCancel={birak}
      >
        <img
          src={url}
          alt=""
          draggable={false}
          onLoad={(e) => setBoyut({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={{
            objectPosition: `${x}% ${y}%`,
            transformOrigin: `${x}% ${y}%`,
            transform: `scale(${yakin})`,
          }}
        />
      </div>
      <div className="kadraj-kontrol">
        <label>
          Yakınlaştır
          <input
            type="range"
            min="1"
            max="2.5"
            step="0.05"
            value={yakin}
            onChange={(e) => onDegis({ x, y, yakin: Number(e.target.value) })}
          />
          <span>{Math.round(yakin * 100)}%</span>
        </label>
        <button type="button" className="btn btn-ikinci" disabled={sifirli} onClick={() => onDegis({ x: 50, y: 50, yakin: 1 })}>
          Sıfırla
        </button>
      </div>
      <small>
        {not ?? 'Önizleme sitedeki oranı gösterir. Çok geniş bilgisayar ekranlarında üst ve alt kısım biraz kesilebilir.'}
      </small>
    </div>
  )
}

export default GorselKadraj

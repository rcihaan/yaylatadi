function Kalp({ dolu = false, boyut = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={boyut} height={boyut} aria-hidden="true">
      <path
        d="M12 21s-7-4.35-9.5-9.1C.7 8.4 2.7 4.5 6.4 4.5c2 0 3.6 1 5.6 3.2 2-2.2 3.6-3.2 5.6-3.2 3.7 0 5.7 3.9 3.9 7.4C19 16.65 12 21 12 21Z"
        fill={dolu ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default Kalp

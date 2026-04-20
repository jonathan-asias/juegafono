const iconDefault = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true }

/** Triángulo de reproducción (relleno, legible sobre fondos oscuros). */
export function PlayIcon(props) {
  return (
    <svg {...iconDefault} {...props}>
      <path d="M8 5.5v13l11-6.5L8 5.5Z" fill="currentColor" />
    </svg>
  )
}

/** Pausa (dos barras). */
export function PauseIcon(props) {
  return (
    <svg {...iconDefault} {...props}>
      <path fill="currentColor" d="M7 6h3.5v12H7V6Zm6.5 0H17v12h-3.5V6Z" />
    </svg>
  )
}

/** Altavoz + ondas: lectura clara de “escuchar audio”. */
export function ListenIcon(props) {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M11 5 6 9H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h2l5 4V5Z"
        fill="currentColor"
      />
      <path
        d="M15.5 8.5c1 1 1 3 0 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />
      <path
        d="M17.5 6.5c1.7 1.7 1.7 5.3 0 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </svg>
  )
}

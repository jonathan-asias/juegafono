import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import PropTypes from 'prop-types'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'

/**
 * Pantalla de inicio: estática hasta que el usuario interactúe (sin animación automática al cargar).
 * Al cerrar, solo entonces puede aplicarse transición (respeta prefers-reduced-motion).
 * @param {{ onDone: () => void }} props
 */
export function SplashScreen({ onDone }) {
  const reducedMotion = useReducedMotion()
  const splashRef = useRef(null)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    splashRef.current?.focus()
  }, [])

  const dismiss = () => {
    if (reducedMotion) {
      onDone()
      return
    }
    setClosing(true)
  }

  return (
    <motion.div
      ref={splashRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950 px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-title"
      initial={false}
      animate={closing ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      onAnimationComplete={() => {
        if (closing) onDone()
      }}
      onClick={dismiss}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          dismiss()
        }
      }}
      tabIndex={0}
    >
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-800/40 text-4xl text-emerald-50 shadow-sm">
          🎧
        </div>
        <h1 id="splash-title" className="mt-5 text-3xl font-extrabold tracking-tight text-emerald-50">
          Juegáfono
        </h1>
        <p className="mt-2 text-sm text-emerald-100/90">
          Exploración sonora para primera infancia
        </p>
        <p className="mt-6 text-xs text-emerald-100/70">Toca o pulsa una tecla para continuar</p>
      </div>
    </motion.div>
  )
}

SplashScreen.propTypes = {
  onDone: PropTypes.func.isRequired,
}

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import PropTypes from 'prop-types'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'

/**
 * Splash de carga (excepción permitida: animación de entrada).
 * @param {{ onDone: () => void }} props
 */
export function SplashScreen({ onDone }) {
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const t = window.setTimeout(() => onDone(), 2000)
    return () => window.clearTimeout(t)
  }, [onDone])

  return (
    <div
      className="texture-grain fixed inset-0 z-50 flex items-center justify-center bg-bg-base px-5"
      role="status"
      aria-label="Cargando Juegáfono"
    >
      <div className="mx-auto w-full max-w-md text-center">
        <div className="mx-auto flex w-full max-w-[280px] items-center justify-center">
          <img
            src="/assets/images/logoJuegafono.png"
            alt="Logotipo de Juegáfono: auricular con ondas de sonido y notas musicales."
            width={560}
            height={560}
            className="h-auto w-full max-h-[min(50dvh,280px)] object-contain"
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <motion.h1
          className="mt-lg font-display text-hero font-semibold text-ink"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          Juegáfono
        </motion.h1>

        <p className="mt-sm font-body text-body text-ink-soft">
          Sonidos de Colombia para explorar
        </p>
        <p className="mt-xs font-body text-small text-ink-muted">
          Desarrollado por <span className="font-semibold text-ink">Vórtico SAS</span>
        </p>

        <div className="mt-lg flex items-center justify-center">
          <span className="h-2 w-2 rounded-full bg-amazonia-mid animate-pulse" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

SplashScreen.propTypes = {
  onDone: PropTypes.func.isRequired,
}

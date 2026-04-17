import { useEffect, useState } from 'react'

/**
 * Respeta `prefers-reduced-motion` fuera de Framer Motion cuando haga falta.
 * @returns {boolean}
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return reduced
}

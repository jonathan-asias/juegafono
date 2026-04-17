import {
  createContext,
  useCallback,
  useMemo,
  useRef,
} from 'react'
import PropTypes from 'prop-types'

/** @typedef {'polite' | 'assertive'} AnnouncerPriority */

export const LiveAnnouncerContext = createContext(null)

/**
 * Proveedor de regiones ARIA live (polite / assertive) para anuncios a lectores de pantalla.
 * @param {{ children: import('react').ReactNode }} props
 */
export function LiveAnnouncer({ children }) {
  const politeRef = useRef(null)
  const assertiveRef = useRef(null)

  /** @type {(message: string, priority?: AnnouncerPriority) => void} */
  const announce = useCallback((message, priority = 'polite') => {
    const el =
      priority === 'assertive' ? assertiveRef.current : politeRef.current
    if (!el) return
    // Truco de reflujo: vaciar y reasignar para que NVDA/VoiceOver re-lean el nodo.
    el.textContent = ''
    // eslint-disable-next-line no-unused-expressions
    el.offsetWidth
    el.textContent = message
  }, [])

  const value = useMemo(() => ({ announce }), [announce])

  return (
    <LiveAnnouncerContext.Provider value={value}>
      <div
        ref={politeRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
      <div
        ref={assertiveRef}
        role="status"
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
      />
      {children}
    </LiveAnnouncerContext.Provider>
  )
}

LiveAnnouncer.propTypes = {
  children: PropTypes.node,
}

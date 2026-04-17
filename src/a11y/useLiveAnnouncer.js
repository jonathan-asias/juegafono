import { useContext } from 'react'
import { LiveAnnouncerContext } from './LiveAnnouncer.jsx'

/**
 * Hook para anunciar mensajes a la región live (polite | assertive).
 * @returns {{ announce: (message: string, priority?: 'polite'|'assertive') => void }}
 */
export function useLiveAnnouncer() {
  const ctx = useContext(LiveAnnouncerContext)
  if (!ctx) {
    throw new Error(
      'useLiveAnnouncer debe usarse dentro de <LiveAnnouncer> (p. ej. vía AccessibilityProvider).',
    )
  }
  return ctx
}

import PropTypes from 'prop-types'
import { LiveAnnouncer } from './LiveAnnouncer.jsx'

/**
 * Envoltorio global: skip link + LiveAnnouncer + contenedor principal.
 * @param {{ children: import('react').ReactNode }} props
 */
export function AccessibilityProvider({ children }) {
  return (
    <>
      <LiveAnnouncer>
        <main id="main-content" className="min-h-dvh">
          {children}
        </main>
      </LiveAnnouncer>
    </>
  )
}

AccessibilityProvider.propTypes = {
  children: PropTypes.node,
}

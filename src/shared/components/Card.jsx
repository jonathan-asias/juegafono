import PropTypes from 'prop-types'

/**
 * Contenedor tipo tarjeta.
 * @param {{ children: import('react').ReactNode, className?: string }} props
 */
export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white p-4 shadow-sm ${className}`}
    >
      {children}
    </div>
  )
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
}

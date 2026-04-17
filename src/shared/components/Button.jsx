import PropTypes from 'prop-types'

/**
 * Botón base reutilizable (Fase 5+).
 * @param {{ children: import('react').ReactNode, type?: 'button'|'submit'|'reset', className?: string, onClick?: () => void }} props
 */
export function Button({ children, type = 'button', className = '', onClick }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`min-h-12 rounded-xl px-4 py-3 text-sm font-semibold ${className}`}
    >
      {children}
    </button>
  )
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  className: PropTypes.string,
  onClick: PropTypes.func,
}

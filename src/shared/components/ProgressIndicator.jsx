import PropTypes from 'prop-types'

/**
 * Indicador decorativo de secciones (no bloquea navegación).
 * @param {{ className?: string }} props
 */
export function ProgressIndicator({ className = '' }) {
  return (
    <div
      className={`flex items-center gap-2 ${className}`}
      aria-hidden="true"
    >
      <span className="h-2 flex-1 rounded-full bg-emerald-700/30" />
      <span className="h-2 flex-1 rounded-full bg-emerald-700/20" />
      <span className="h-2 flex-1 rounded-full bg-emerald-700/10" />
    </div>
  )
}

ProgressIndicator.propTypes = {
  className: PropTypes.string,
}

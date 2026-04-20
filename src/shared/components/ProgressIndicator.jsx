import PropTypes from 'prop-types'

/**
 * Indicador decorativo de secciones (no bloquea navegación).
 * @param {{ className?: string }} props
 */
export function ProgressIndicator({ className = '' }) {
  return (
    <div
      className={`texture-grain flex items-center gap-2 rounded-full border px-4 py-3 ${className}`}
      style={{
        borderColor: 'rgba(44,36,22,0.1)',
        backgroundColor: 'var(--color-bg-card)',
        borderRadius: 'var(--radius-full)',
      }}
      aria-hidden="true"
    >
      <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: 'rgba(44,36,22,0.18)' }} />
      <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: 'rgba(44,36,22,0.12)' }} />
      <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: 'rgba(44,36,22,0.08)' }} />
    </div>
  )
}

ProgressIndicator.propTypes = {
  className: PropTypes.string,
}

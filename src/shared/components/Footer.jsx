import PropTypes from 'prop-types'

/**
 * Footer global — papel, tinta, editorial.
 * @param {{ className?: string }} props
 */
export function Footer({ className = '' }) {
  const year = new Date().getFullYear()
  return (
    <footer
      className={`mt-2xl min-w-0 max-w-full overflow-x-hidden texture-grain ${className}`}
      style={{
        borderTop: '1.5px solid rgba(44,36,22,0.1)',
        backgroundColor: 'var(--color-bg-card)',
      }}
    >
      <div className="mx-auto max-w-6xl px-5 py-lg">
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <p className="font-body text-small text-ink-soft">
            <span className="font-semibold text-ink">Juegáfono</span> — Sonidos de Colombia para
            explorar.
          </p>
          <p className="font-body text-small text-ink-muted">
            Desarrollado por <span className="font-semibold text-ink">Vórtico SAS</span>
          </p>
          <p className="font-body text-small text-ink-muted">© {year}</p>
        </div>
      </div>
    </footer>
  )
}

Footer.propTypes = {
  className: PropTypes.string,
}


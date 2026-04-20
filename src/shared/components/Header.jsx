import PropTypes from 'prop-types'

/**
 * Header global (64px) — limpio, editorial.
 * @param {{ title: string, leftAction?: { label: string, onPress: () => void } }} props
 */
export function Header({ title, leftAction }) {
  return (
    <header
      className="sticky top-0 z-50 h-16 max-w-full overflow-x-hidden bg-bg-base"
      style={{ borderBottom: '1.5px solid rgba(44,36,22,0.1)' }}
    >
      <div className="mx-auto grid h-full min-w-0 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-5">
        <div className="flex justify-start">
          {leftAction ? (
            <button
              type="button"
              onClick={leftAction.onPress}
              className="min-h-12 rounded-full border px-4 py-2 font-body text-small font-medium text-ink transition-opacity duration-200 hover:opacity-85"
              style={{
                borderColor: 'rgba(44,36,22,0.22)',
                backgroundColor: 'rgba(253,246,236,0.92)',
              }}
            >
              {leftAction.label}
            </button>
          ) : (
            <div className="min-h-12 w-[120px]" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 text-center">
          <span className="truncate font-display text-[1.25rem] font-bold text-ink">
            {title}
          </span>
        </div>

        <div className="flex justify-end">
          <div className="min-h-12 w-[120px]" aria-hidden="true" />
        </div>
      </div>
    </header>
  )
}

Header.propTypes = {
  title: PropTypes.string.isRequired,
  leftAction: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onPress: PropTypes.func.isRequired,
  }),
}


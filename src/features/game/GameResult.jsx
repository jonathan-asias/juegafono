import PropTypes from 'prop-types'

/**
 * Feedback visual del juego sin puntajes (Fase 5 refinará copy y motion).
 * @param {{ title: string, message: string }} props
 */
export function GameResult({ title, message }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-bold text-stone-900">{title}</p>
      <p className="mt-1 text-sm text-stone-700">{message}</p>
    </div>
  )
}

GameResult.propTypes = {
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
}

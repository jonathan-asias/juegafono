import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useAudioEngine } from '../audio/useAudioEngine.js'
import { useLiveAnnouncer } from '../../a11y/useLiveAnnouncer.js'
import { findAnimalById } from '../regions/regions.data.js'
import { useGameHistory } from '../../shared/utils/storage.js'

/**
 * Baraja 1 correcto + 2 distractores (por ids declarados en la región).
 * @param {import('../regions/regions.data.js').Region} region
 */
function buildGameOptions(region) {
  const correct = region.animals.find((a) => a.type === 'representativo')
  if (!correct) return []

  const distractorIds = region.game?.distractorAnimalIds ?? []
  const distractors = distractorIds
    .map((id) => findAnimalById(id))
    .filter(Boolean)
    .slice(0, 2)

  const pool = [correct, ...distractors].filter(Boolean)
  // Fisher–Yates shuffle
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, 3)
}

/**
 * @param {{
 *  animal: import('../regions/regions.data.js').Animal,
 *  selectedId: string | null,
 *  correctId: string,
 *  revealed: boolean,
 *  onSelect: (animal: import('../regions/regions.data.js').Animal) => void,
 *  correctName: string,
 * }} props
 */
function OptionButton({
  animal,
  selectedId,
  correctId,
  revealed,
  onSelect,
  correctName,
}) {
  const checked = selectedId === animal.id
  const isCorrect = animal.id === correctId

  let resultText = ''
  if (revealed) {
    resultText = isCorrect ? 'Correcto' : 'Incorrecto'
  }

  const resultLabel = revealed
    ? isCorrect
      ? `${animal.name} — ¡correcto!`
      : `${animal.name} — incorrecto, la respuesta era ${correctName}`
    : animal.name

  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={resultLabel}
      className="flex min-h-12 w-full flex-col gap-2 rounded-2xl border border-stone-300 bg-white p-4 text-left text-sm font-semibold text-stone-900 shadow-sm focus:outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      onClick={() => onSelect(animal)}
    >
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="text-lg">
          {revealed ? (isCorrect ? '✅' : '⛔') : '🔎'}
        </span>
        <span>{animal.name}</span>
      </span>

      {revealed ? (
        <span className="text-xs font-normal text-stone-700">
          <span className="sr-only">{resultText}. </span>
          {isCorrect
            ? '¡Bien escuchado! Este era el sonido.'
            : `La respuesta era: ${correctName}.`}
        </span>
      ) : null}
    </button>
  )
}

OptionButton.propTypes = {
  animal: PropTypes.object.isRequired,
  selectedId: PropTypes.string,
  correctId: PropTypes.string.isRequired,
  revealed: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
  correctName: PropTypes.string.isRequired,
}

/**
 * Juego "adivina el audio" sin puntajes ni contadores.
 * @param {{ region: import('../regions/regions.data.js').Region }} props
 */
export function GuessTheAudio({ region }) {
  const { announce } = useLiveAnnouncer()
  const { isFirstTime, markPlayed } = useGameHistory(region.slug)
  const correct = useMemo(
    () => region.animals.find((a) => a.type === 'representativo'),
    [region.animals],
  )

  const [options, setOptions] = useState(() => buildGameOptions(region))
  const [selectedId, setSelectedId] = useState(null)
  const [revealed, setRevealed] = useState(false)

  const { play, stop, hasError } = useAudioEngine(correct?.audioSrc)
  const optionSignature = useMemo(
    () => options.map((o) => o.id).join('|'),
    [options],
  )
  const autoplayRoundRef = useRef(0)

  const resetRound = useCallback(() => {
    setOptions(buildGameOptions(region))
    setSelectedId(null)
    setRevealed(false)
  }, [region])

  useEffect(() => {
    resetRound()
  }, [resetRound])

  useEffect(() => {
    markPlayed().catch(() => {})
  }, [markPlayed])

  useEffect(() => {
    if (!correct) return undefined
    autoplayRoundRef.current += 1
    const round = autoplayRoundRef.current
    const t = window.setTimeout(() => {
      if (round !== autoplayRoundRef.current) return
      if (!hasError) play()
    }, 250)
    return () => window.clearTimeout(t)
  }, [correct, hasError, play, optionSignature])

  const handleSelect = useCallback(
    (animal) => {
      if (!correct) return
      if (revealed) return
      setSelectedId(animal.id)
      setRevealed(true)
      const isCorrect = animal.id === correct.id
      announce(
        isCorrect
          ? `Correcto. Era ${correct.name}.`
          : `Incorrecto. La respuesta era ${correct.name}.`,
        'assertive',
      )
    },
    [announce, correct, revealed],
  )

  if (!correct) {
    return (
      <p className="text-stone-700">
        Esta región aún no tiene animales para el juego.
      </p>
    )
  }

  return (
    <section aria-labelledby="game-title">
      {isFirstTime ? (
        <p className="text-sm text-stone-700" role="status">
          ¡Bienvenida/o! Juguemos por primera vez en esta región.
        </p>
      ) : null}
      <h3 id="game-title" className="text-2xl font-bold text-stone-900">
        {region.game.question}
      </h3>

      <div className="mt-2 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            stop()
            play()
            announce('Escuchando de nuevo el sonido misterioso.', 'polite')
          }}
          className="min-h-12 rounded-2xl px-4 py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: `var(${region.colorVarAccent})` }}
          aria-label="Escuchar de nuevo el sonido misterioso"
        >
          Escuchar de nuevo
        </button>

        {revealed ? (
          <button
            type="button"
            onClick={resetRound}
            className="min-h-12 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900"
          >
            Jugar otra vez
          </button>
        ) : null}
      </div>

      <div
        className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        role="radiogroup"
        aria-label="Opciones de animales"
      >
        {options.map((animal) => (
          <OptionButton
            key={animal.id}
            animal={animal}
            selectedId={selectedId}
            correctId={correct.id}
            revealed={revealed}
            onSelect={handleSelect}
            correctName={correct.name}
          />
        ))}
      </div>

      {hasError ? (
        <p className="mt-4 text-sm text-red-800" role="status">
          No pudimos cargar el audio en este dispositivo. Intenta de nuevo
          cuando vuelvas a tener señal y recarga la página una vez.
        </p>
      ) : null}
    </section>
  )
}

GuessTheAudio.propTypes = {
  region: PropTypes.object.isRequired,
}

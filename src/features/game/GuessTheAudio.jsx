import { useCallback, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { useAudioEngine } from '../audio/useAudioEngine.js'
import { ListenIcon } from '../audio/audioIcons.jsx'
import { useLiveAnnouncer } from '../../a11y/useLiveAnnouncer.js'
import { findAnimalById } from '../regions/regions.data.js'
import { useGameHistory } from '../../shared/utils/storage.js'

function regionVar(slug, tone) {
  return `var(--color-${slug}-${tone})`
}

/** Mascota “anfitriona” del acertijo: no muestra al animal correcto antes de revelar. */
const GAME_HINT_IMAGE_SRC = '/assets/images/orejon-whisper.png'

function animalEmoji(animalId) {
  const id = (animalId ?? '').toLowerCase()
  if (id.includes('jaguar')) return '🐆'
  if (id.includes('mono')) return '🐒'
  if (id.includes('condor')) return '🦅'
  if (id.includes('guacamaya')) return '🦜'
  return '🐾'
}

function CheckIcon(props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M20 7L10 17l-5-5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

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
  regionSlug,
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

  const baseBorder = 'rgba(44,36,22,0.1)'
  const baseBg = 'var(--color-bg-card)'
  const correctBorder = regionVar(regionSlug, 'mid')
  const correctBg = regionVar(regionSlug, 'light')

  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={resultLabel}
      className="flex h-[72px] w-full max-w-full min-w-0 items-center justify-between rounded-lg border px-4 text-left font-body text-body text-ink transition-transform duration-200 focus:outline-none hover:-translate-y-[2px]"
      style={{
        borderRadius: 'var(--radius-lg)',
        borderColor: revealed ? (isCorrect ? correctBorder : 'var(--color-ink-soft)') : baseBorder,
        backgroundColor: revealed
          ? isCorrect
            ? correctBg
            : 'rgba(44,36,22,0.05)'
          : baseBg,
      }}
      onClick={() => onSelect(animal)}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center text-[40px] leading-none"
        >
          {animalEmoji(animal.id)}
        </span>
        <span
          className="min-w-0 truncate"
          style={{ textDecoration: revealed && !isCorrect ? 'line-through' : 'none' }}
        >
          {animal.name}
        </span>
      </span>

      <span className="flex items-center gap-2">
        {revealed && isCorrect ? (
          <span style={{ color: regionVar(regionSlug, 'dark') }}>
            <CheckIcon />
          </span>
        ) : null}
        <span aria-hidden="true" className="text-ink-muted">
          →
        </span>
        <span className="sr-only">{resultText}</span>
      </span>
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
  regionSlug: PropTypes.string.isRequired,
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
      <p className="font-body text-body text-ink-soft">
        Esta región aún no tiene animales para el juego.
      </p>
    )
  }

  return (
    <section
      aria-labelledby="game-title"
      className="min-w-0 max-w-full overflow-x-hidden text-center"
    >
      {isFirstTime ? (
        <p className="font-body text-small text-ink-soft" role="status">
          ¡Bienvenida/o! Juguemos por primera vez en esta región.
        </p>
      ) : null}

      <figure
        className="mx-auto mt-sm w-full min-w-0 max-w-[min(100%,260px)] overflow-hidden rounded-xl border px-sm pb-sm pt-sm"
        style={{
          borderRadius: 'var(--radius-lg)',
          borderColor: 'rgba(44,36,22,0.1)',
          backgroundColor: 'var(--color-bg-card)',
        }}
      >
        <img
          src={revealed ? correct.imageSrc : GAME_HINT_IMAGE_SRC}
          width={220}
          height={140}
          alt={
            revealed
              ? `Ilustración de ${correct.name}`
              : 'El Orejón escucha: adivina qué animal suena'
          }
          className="mx-auto h-[140px] w-full object-contain object-center transition-opacity duration-300 ease-out"
          loading="lazy"
          decoding="async"
        />
        <figcaption className="mt-xs px-1 font-body text-small text-ink-soft">
          {revealed ? `Así se ve ${correct.name}.` : 'Solo el audio te da la pista: la imagen es El Orejón, no el animal.'}
        </figcaption>
      </figure>

      <h3
        id="game-title"
        className="mt-md break-words px-1 font-display text-h2 font-semibold text-ink"
      >
        {region.game.question}
      </h3>

      <div className="mt-md flex min-w-0 flex-wrap justify-center gap-3 px-1">
        <button
          type="button"
          onClick={() => {
            stop()
            play()
            announce('Escuchando el sonido misterioso.', 'polite')
          }}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 font-body text-small font-medium text-bg-base transition-opacity duration-200 hover:opacity-85"
          style={{ backgroundColor: regionVar(region.slug, 'dark') }}
          aria-label="Escuchar el sonido misterioso del animal"
        >
          <span className="flex shrink-0 items-center text-bg-base" aria-hidden="true">
            <ListenIcon />
          </span>
          Escuchar el sonido
        </button>

        {revealed ? (
          <button
            type="button"
            onClick={resetRound}
            className="min-h-12 rounded-full border px-5 py-3 font-body text-small font-medium text-ink transition-opacity duration-200 hover:opacity-85"
            style={{
              borderColor: 'rgba(44,36,22,0.18)',
              backgroundColor: 'transparent',
            }}
          >
            Jugar otra vez
          </button>
        ) : null}
      </div>

      <div
        className="mt-lg grid min-w-0 grid-cols-1 gap-3"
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
            regionSlug={region.slug}
          />
        ))}
      </div>

      {hasError ? (
        <p className="mt-md font-body text-small text-ink-soft" role="status">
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

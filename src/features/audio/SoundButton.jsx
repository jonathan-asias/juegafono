import { useButton } from '@react-aria/button'
import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useAudioEngine } from './useAudioEngine.js'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'

/**
 * Botón grande para reproducir/pausar un sonido (Fase 4: onda animada).
 * @param {{ labelAnimalName: string, audioSrc: string }} props
 */
export function SoundButton({ labelAnimalName, audioSrc }) {
  const ref = useRef(null)
  const audio = useAudioEngine(audioSrc)
  const reducedMotion = useReducedMotion()

  const { buttonProps } = useButton(
    {
      onPress: () => {
        if (audio.hasError) return
        if (audio.isPlaying) audio.pause()
        else audio.play()
      },
      isDisabled: audio.isLoading || audio.hasError,
      'aria-label': audio.hasError
        ? 'Sonido no disponible'
        : audio.isPlaying
          ? 'Pausar sonido'
          : `Reproducir sonido del ${labelAnimalName}`,
    },
    ref,
  )

  const stateLabel = audio.hasError
    ? 'Error'
    : audio.isLoading
      ? 'Cargando'
      : audio.isPlaying
        ? 'Reproduciendo'
        : 'Listo'

  const showWaveAnimation = audio.isPlaying && !reducedMotion && !audio.hasError

  return (
    <button
      {...buttonProps}
      ref={ref}
      type="button"
      className="flex min-h-[80px] w-full items-center justify-center gap-3 rounded-2xl border border-stone-300 bg-white px-4 py-4 text-base font-bold text-stone-900 shadow-sm"
    >
      <span aria-hidden="true" className="text-2xl">
        {audio.hasError ? '⚠️' : audio.isPlaying ? '⏸️' : '🔊'}
      </span>

      <span className="flex items-center gap-3">
        <span>{stateLabel}</span>

        <span
          aria-hidden="true"
          className="flex h-5 w-7 items-end justify-center gap-1"
        >
          {[0, 1, 2].map((i) => (
            <span
              // eslint-disable-next-line react/no-array-index-key
              key={i}
              className={[
                'block w-1 rounded-full bg-emerald-800/80',
                showWaveAnimation ? 'animate-[wave_900ms_ease-in-out_infinite]' : '',
              ].join(' ')}
              style={{
                height: showWaveAnimation ? undefined : 6,
                animationDelay: showWaveAnimation ? `${i * 140}ms` : undefined,
              }}
            />
          ))}
        </span>
      </span>
    </button>
  )
}

SoundButton.propTypes = {
  labelAnimalName: PropTypes.string.isRequired,
  audioSrc: PropTypes.string.isRequired,
}

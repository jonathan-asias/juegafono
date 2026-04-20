import { useButton } from '@react-aria/button'
import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useAudioEngine } from './useAudioEngine.js'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'
import { PauseIcon, PlayIcon } from './audioIcons.jsx'

function regionVar(slug, tone) {
  return `var(--color-${slug}-${tone})`
}

function SpinnerIcon(props) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Botón grande para reproducir/pausar un sonido (Fase 4: onda animada).
 * @param {{ labelAnimalName: string, audioSrc: string, regionSlug: string }} props
 */
export function SoundButton({ labelAnimalName, audioSrc, regionSlug }) {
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

  const baseBg = audio.hasError
    ? 'var(--color-ink-soft)'
    : regionVar(regionSlug, 'dark')
  const iconColor = 'var(--color-bg-base)'

  return (
    <button
      {...buttonProps}
      ref={ref}
      type="button"
      className="flex min-h-12 w-full flex-col items-center justify-center gap-sm font-body"
    >
      <span
        className={[
          'relative flex h-[88px] w-[88px] items-center justify-center rounded-full',
          audio.isPlaying && !reducedMotion && !audio.hasError ? 'ring-pulse' : '',
        ].join(' ')}
        style={{ backgroundColor: baseBg }}
      >
        {audio.isLoading ? (
          <span style={{ color: iconColor }} className="animate-spin">
            <SpinnerIcon />
          </span>
        ) : audio.hasError ? (
          <span style={{ color: iconColor }} className="text-[22px] font-semibold">
            ×
          </span>
        ) : (
          <span style={{ color: iconColor }} className="flex items-center justify-center">
            {audio.isPlaying ? <PauseIcon /> : <PlayIcon />}
          </span>
        )}
      </span>

      <span className="text-center font-body text-small text-ink-soft">
        {labelAnimalName}
      </span>
    </button>
  )
}

SoundButton.propTypes = {
  labelAnimalName: PropTypes.string.isRequired,
  audioSrc: PropTypes.string.isRequired,
  regionSlug: PropTypes.string.isRequired,
}

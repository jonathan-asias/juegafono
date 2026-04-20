import { motion, motionValue, useAnimationFrame } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { CELEBRATION_MESSAGES } from './celebrationMessages.js'
import { useVoiceRecorder } from './useVoiceRecorder.js'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'

function regionVar(slug, tone) {
  return `var(--color-${slug}-${tone})`
}

const WAVE_BAR_COUNT = 18

/**
 * Barras reactivas al micrófono con motion + useAnimationFrame (sin setState por frame).
 * Si no hay AnalyserNode, muestra una onda suave de respaldo.
 */
function RecordingMotionWaves({ analyserNode, regionSlug }) {
  const reducedMotion = useReducedMotion()
  const analyserRef = useRef(analyserNode)
  useEffect(() => {
    analyserRef.current = analyserNode
  }, [analyserNode])

  const heights = useMemo(
    () => Array.from({ length: WAVE_BAR_COUNT }, () => motionValue(10)),
    [],
  )

  useAnimationFrame((t) => {
    const analyser = analyserRef.current
    const n = heights.length
    if (analyser && analyser.frequencyBinCount > 0) {
      const buffer = new Uint8Array(analyser.frequencyBinCount)
      analyser.getByteFrequencyData(buffer)
      for (let i = 0; i < n; i += 1) {
        const idx = Math.min(
          buffer.length - 1,
          Math.floor(((i + 0.5) / n) * buffer.length),
        )
        const v = (buffer[idx] ?? 0) / 255
        heights[i].set(6 + v * 78)
      }
      return
    }
    const time = t / 1000
    for (let i = 0; i < n; i += 1) {
      const wobble = 0.45 + 0.55 * Math.sin(time * (2.6 + i * 0.07) + i * 0.4)
      heights[i].set(8 + wobble * 36)
    }
  })

  const barColor = `color-mix(in srgb, ${regionVar(regionSlug, 'mid')} 88%, transparent)`

  if (reducedMotion) {
    return (
      <div
        className="mt-sm flex h-24 items-end justify-center gap-1 rounded-xl border px-2 py-2"
        style={{
          borderRadius: 'var(--radius-lg)',
          borderColor: 'rgba(44,36,22,0.12)',
          backgroundColor: 'var(--color-bg-card)',
        }}
        role="img"
        aria-label="Actividad de grabación activa"
      >
        {Array.from({ length: WAVE_BAR_COUNT }, (_, i) => (
          <div
            key={i}
            className="w-1.5 shrink-0 rounded-full"
            style={{
              height: `${20 + (i % 6) * 8}px`,
              backgroundColor: barColor,
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className="mt-sm flex h-24 items-end justify-center gap-1 rounded-xl border px-2 py-2"
      style={{
        borderRadius: 'var(--radius-lg)',
        borderColor: 'rgba(44,36,22,0.12)',
        backgroundColor: 'var(--color-bg-card)',
      }}
      role="img"
      aria-labelledby="wave-desc"
    >
      {heights.map((mv, i) => (
        <motion.div
          key={i}
          className="w-1.5 shrink-0 rounded-full will-change-[height]"
          style={{
            height: mv,
            maxHeight: '80px',
            backgroundColor: barColor,
          }}
        />
      ))}
    </div>
  )
}

RecordingMotionWaves.propTypes = {
  analyserNode: PropTypes.object,
  regionSlug: PropTypes.string.isRequired,
}

/**
 * Imitación sonora mediada por adulto (Fase 6).
 * @param {{ animal?: import('../regions/regions.data.js').Animal, regionSlug: string }} props
 */
export function SoundImitation({ animal, regionSlug }) {
  const {
    permissionState,
    status,
    recordingUrl,
    recordingEmpty,
    analyserNode,
    requestPermission,
    startRecording,
    stopRecording,
    reset,
  } = useVoiceRecorder()

  const repeatBtnRef = useRef(null)

  const [celebrationMessage, setCelebrationMessage] = useState('')
  const [celebrationEmoji, setCelebrationEmoji] = useState('✨')
  const [celebrationRotation, setCelebrationRotation] = useState(0)

  const animalName = animal?.name ?? 'este animal'
  const fallbackBodyInstruction = useMemo(() => {
    const lower = (animal?.id ?? '').toLowerCase()
    if (lower.includes('delfin')) {
      return `¡Mueve los brazos como si nadaras y tararea el sonido del ${animalName}!`
    }
    if (lower.includes('rana')) {
      return `¡Da saltitos suaves y haz un “cri-cri” con tu voz como la ${animalName}!`
    }
    return `¡Imita con tu cuerpo y tu voz el sonido del ${animalName}!`
  }, [animal?.id, animalName])

  useEffect(() => {
    if (status !== 'celebrating') return
    const idx = Math.floor(Math.random() * CELEBRATION_MESSAGES.length)
    setCelebrationMessage(CELEBRATION_MESSAGES[idx] ?? '¡Muy bien!')
    const emojis = ['✨', '🎉', '🫶', '🌿', '🎧', '🐾']
    setCelebrationEmoji(emojis[Math.floor(Math.random() * emojis.length)] ?? '✨')
    setCelebrationRotation(Math.floor(Math.random() * 38) - 19)
    window.setTimeout(() => repeatBtnRef.current?.focus(), 0)
  }, [status])

  const canRecord = Boolean(animal) && permissionState !== 'denied'
  const isRecording = status === 'recording'

  return (
    <div
      className="texture-grain max-w-full overflow-x-hidden rounded-xl border p-lg text-ink"
      style={{
        borderRadius: 'var(--radius-lg)',
        borderColor: 'rgba(44,36,22,0.1)',
        backgroundColor: 'var(--color-bg-card)',
      }}
    >
      <p className="font-body text-small font-semibold text-ink">Imitación</p>

      {!animal ? (
        <p className="mt-2 text-sm text-stone-700">
          Próximamente: esta región aún no tiene un animal listo para imitar.
        </p>
      ) : null}

      {permissionState === 'denied' ? (
        <div
          className="mt-md rounded-xl border p-md"
          style={{
            borderRadius: 'var(--radius-lg)',
            borderColor: 'rgba(44,36,22,0.12)',
            backgroundColor: 'rgba(44,36,22,0.03)',
          }}
        >
          <p className="font-body text-small font-semibold text-ink">
            Hagámoslo sin micrófono
          </p>
          <p className="mt-sm font-body text-body text-ink-soft">{fallbackBodyInstruction}</p>
          <p className="mt-sm font-body text-body text-ink-soft">
            Si quieres, intenta también con palmas suaves o golpecitos en las
            piernas para marcar el ritmo.
          </p>
        </div>
      ) : null}

      {status === 'celebrating' ? (
        <div
          className="mt-lg rounded-xl border p-lg text-center"
          style={{
            borderRadius: 'var(--radius-lg)',
            borderColor: 'rgba(44,36,22,0.12)',
            backgroundColor: `color-mix(in srgb, ${regionVar(regionSlug, 'light')} 60%, var(--color-bg-card))`,
          }}
        >
          <div
            className="mx-auto mb-sm w-fit text-[2.25rem]"
            aria-hidden="true"
            style={{ transform: `rotate(${celebrationRotation}deg)` }}
          >
            {celebrationEmoji}
          </div>
          <p className="font-display text-h2 font-semibold text-ink" role="status">
            {celebrationMessage}
          </p>

          {recordingUrl ? (
            <div className="mt-4">
              <p className="font-body text-small text-ink-soft" id="playback-your-recording-label">
                Así quedó tu grabación. Puedes escucharla cuantas veces quieras.
              </p>
              <audio
                key={recordingUrl}
                controls
                playsInline
                preload="metadata"
                src={recordingUrl}
                className="mt-sm min-h-12 w-full rounded-xl border"
                style={{
                  borderRadius: 'var(--radius-md)',
                  borderColor: 'rgba(44,36,22,0.12)',
                  backgroundColor: 'var(--color-bg-card)',
                }}
                aria-labelledby="playback-your-recording-label"
              />
            </div>
          ) : recordingEmpty ? (
            <p className="mt-sm font-body text-small text-ink-soft" role="status">
              Esta vez la grabación quedó vacía. Prueba de nuevo con el botón Repetir.
            </p>
          ) : (
            <p className="mt-sm font-body text-small text-ink-soft" aria-live="polite">
              Preparando tu audio…
            </p>
          )}

          <button
            ref={repeatBtnRef}
            type="button"
            className="mt-lg min-h-12 rounded-full px-5 py-3 font-body text-small font-medium text-bg-base transition-opacity duration-200 hover:opacity-85"
            aria-label="Repetir actividad de imitación"
            onClick={() => {
              setCelebrationMessage('')
              reset()
            }}
            style={{ backgroundColor: regionVar(regionSlug, 'dark') }}
          >
            Repetir
          </button>
        </div>
      ) : null}

      {status !== 'celebrating' ? (
        <div className="mt-3">
          <p className="font-body text-body text-ink-soft" id="imitate-help">
            Un adulto puede acompañarte. No hay “bien” o “mal”: solo jugar y
            probar tu propia versión del sonido.
          </p>

          <div className="mt-lg flex flex-wrap gap-3">
            {!isRecording ? (
              <button
                type="button"
                className="flex min-h-12 flex-col items-center justify-center gap-sm rounded-xl disabled:opacity-50"
                aria-label="Empezar grabación de imitación"
                aria-describedby="imitate-help"
                disabled={!canRecord}
                onClick={async () => {
                  // `startRecording` vuelve a pedir getUserMedia, así no dependemos
                  // de `permissionState` en el mismo tick.
                  await requestPermission()
                  await startRecording()
                }}
              >
                <span
                  className="flex h-[88px] w-[88px] items-center justify-center rounded-full"
                  style={{ backgroundColor: regionVar(regionSlug, 'dark') }}
                  aria-hidden="true"
                >
                  <span className="text-[22px]" style={{ color: 'var(--color-bg-base)' }}>
                    🎙️
                  </span>
                </span>
                <span className="font-body text-small text-ink-soft">Grabar</span>
              </button>
            ) : (
              <button
                type="button"
                className="flex min-h-12 flex-col items-center justify-center gap-sm rounded-xl"
                aria-label="Detener grabación de imitación"
                onClick={stopRecording}
              >
                <span
                  className="flex h-[88px] w-[88px] items-center justify-center rounded-full"
                  style={{ backgroundColor: regionVar(regionSlug, 'accent') }}
                  aria-hidden="true"
                >
                  <span className="text-[22px]" style={{ color: 'var(--color-bg-base)' }}>
                    ■
                  </span>
                </span>
                <span className="font-body text-small text-ink-soft">Detener</span>
              </button>
            )}

            <span className="sr-only" aria-live="polite">
              {isRecording ? 'Grabando.' : ''}
            </span>
          </div>

          {isRecording ? (
            <div className="mt-4">
              <p className="font-body text-small text-ink-muted" id="wave-desc">
                Ondas mientras grabas: mueven el volumen de tu voz.
              </p>
              <RecordingMotionWaves analyserNode={analyserNode} regionSlug={regionSlug} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

SoundImitation.propTypes = {
  animal: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  }),
  regionSlug: PropTypes.string.isRequired,
}

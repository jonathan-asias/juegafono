import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { CELEBRATION_MESSAGES } from './celebrationMessages.js'
import { useVoiceRecorder } from './useVoiceRecorder.js'

/**
 * Imitación sonora mediada por adulto (Fase 6).
 * @param {{ animal?: import('../regions/regions.data.js').Animal }} props
 */
export function SoundImitation({ animal }) {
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

  const canvasRef = useRef(null)
  const rafRef = useRef(0)
  const repeatBtnRef = useRef(null)

  const [celebrationMessage, setCelebrationMessage] = useState('')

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

  const drawWave = useMemo(() => {
    return () => {
      const canvas = canvasRef.current
      const analyser = analyserNode
      if (!canvas || !analyser) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const targetW = Math.max(1, Math.floor(rect.width * dpr))
      const targetH = Math.max(1, Math.floor(rect.height * dpr))
      if (canvas.width !== targetW) canvas.width = targetW
      if (canvas.height !== targetH) canvas.height = targetH

      const buffer = new Uint8Array(analyser.fftSize)
      analyser.getByteTimeDomainData(buffer)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Fondo suave
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Línea de onda
      ctx.lineWidth = Math.max(2, Math.floor(2 * dpr))
      ctx.strokeStyle = 'rgba(6, 95, 70, 0.9)' // emerald-800 aprox
      ctx.beginPath()

      const mid = canvas.height / 2
      const slice = canvas.width / buffer.length
      let x = 0
      for (let i = 0; i < buffer.length; i += 1) {
        const v = buffer[i] / 128.0
        const y = mid + (v - 1) * (mid * 0.85)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        x += slice
      }
      ctx.lineTo(canvas.width, mid)
      ctx.stroke()
    }
  }, [analyserNode])

  useEffect(() => {
    if (status !== 'recording') return undefined

    const loop = () => {
      drawWave()
      rafRef.current = window.requestAnimationFrame(loop)
    }

    rafRef.current = window.requestAnimationFrame(loop)
    return () => {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [drawWave, status])

  useEffect(() => {
    if (status !== 'celebrating') return
    const idx = Math.floor(Math.random() * CELEBRATION_MESSAGES.length)
    setCelebrationMessage(CELEBRATION_MESSAGES[idx] ?? '¡Muy bien!')
    window.setTimeout(() => repeatBtnRef.current?.focus(), 0)
  }, [status])

  const canRecord = Boolean(animal) && permissionState !== 'denied'
  const isRecording = status === 'recording'

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 text-stone-800 shadow-sm">
      <p className="text-sm font-semibold text-stone-900">Imitación</p>

      {!animal ? (
        <p className="mt-2 text-sm text-stone-700">
          Próximamente: esta región aún no tiene un animal listo para imitar.
        </p>
      ) : null}

      {permissionState === 'denied' ? (
        <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Hagámoslo sin micrófono
          </p>
          <p className="mt-2 text-sm text-amber-900">{fallbackBodyInstruction}</p>
          <p className="mt-2 text-sm text-amber-900">
            Si quieres, intenta también con palmas suaves o golpecitos en las
            piernas para marcar el ritmo.
          </p>
        </div>
      ) : null}

      {status === 'celebrating' ? (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-900" role="status">
            {celebrationMessage}
          </p>

          {recordingUrl ? (
            <div className="mt-4">
              <p className="text-sm text-emerald-900" id="playback-your-recording-label">
                Así quedó tu grabación. Puedes escucharla cuantas veces quieras.
              </p>
              <audio
                key={recordingUrl}
                controls
                playsInline
                preload="metadata"
                src={recordingUrl}
                className="mt-2 min-h-12 w-full rounded-xl border border-emerald-200 bg-white"
                aria-labelledby="playback-your-recording-label"
              />
            </div>
          ) : recordingEmpty ? (
            <p className="mt-3 text-sm text-emerald-800" role="status">
              Esta vez la grabación quedó vacía. Prueba de nuevo con el botón Repetir.
            </p>
          ) : (
            <p className="mt-3 text-sm text-emerald-800" aria-live="polite">
              Preparando tu audio…
            </p>
          )}

          <button
            ref={repeatBtnRef}
            type="button"
            className="mt-4 min-h-12 rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white"
            aria-label="Repetir actividad de imitación"
            onClick={() => {
              setCelebrationMessage('')
              reset()
            }}
          >
            Repetir
          </button>
        </div>
      ) : null}

      {status !== 'celebrating' ? (
        <div className="mt-3">
          <p className="text-sm text-stone-700" id="imitate-help">
            Un adulto puede acompañarte. No hay “bien” o “mal”: solo jugar y
            probar tu propia versión del sonido.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            {!isRecording ? (
              <button
                type="button"
                className="min-h-12 rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                aria-label="Empezar grabación de imitación"
                aria-describedby="imitate-help"
                disabled={!canRecord}
                onClick={async () => {
                  console.log(
                    '[SoundImitation] botón presionado, estado:',
                    permissionState,
                  )
                  // `startRecording` vuelve a pedir getUserMedia, así no dependemos
                  // de `permissionState` en el mismo tick.
                  await requestPermission()
                  await startRecording()
                }}
              >
                Empezar a grabar
              </button>
            ) : (
              <button
                type="button"
                className="min-h-12 rounded-2xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white"
                aria-label="Detener grabación de imitación"
                onClick={stopRecording}
              >
                Detener
              </button>
            )}

            <span className="sr-only" aria-live="polite">
              {isRecording ? 'Grabando.' : ''}
            </span>
          </div>

          {isRecording ? (
            <div className="mt-4">
              <p className="text-xs text-stone-600" id="wave-desc">
                Visualización de la onda durante la grabación.
              </p>
              <canvas
                ref={canvasRef}
                className="mt-2 h-20 w-full rounded-2xl border border-stone-200 bg-white"
                role="img"
                aria-describedby="wave-desc"
              />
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
}

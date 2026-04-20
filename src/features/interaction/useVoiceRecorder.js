import { useCallback, useEffect, useRef, useState } from 'react'

/** Intervalo (ms) para recibir chunks; sin esto varios navegadores no entregan audio al detener. */
const RECORDING_TIMESLICE_MS = 200

const RECORDING_MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/mp4;codecs=mp4a.40.2',
]

function pickRecordingMimeType() {
  if (typeof MediaRecorder === 'undefined') return ''
  const { isTypeSupported } = MediaRecorder
  if (typeof isTypeSupported !== 'function') return ''
  for (const mimeType of RECORDING_MIME_CANDIDATES) {
    if (isTypeSupported(mimeType)) return mimeType
  }
  return ''
}

/**
 * Grabación de voz (Fase 6): permisos + MediaRecorder.
 * Principio pedagógico + privacidad:
 * - La grabación NO se analiza ni se compara.
 * - La grabación no se envía a ningún servidor: solo existe en memoria en esta sesión
 *   para que la persona pueda escucharla; al repetir la actividad o salir se libera.
 *
 * @returns {{
 *  permissionState: 'granted' | 'denied' | 'prompt',
 *  status: 'idle' | 'recording' | 'celebrating',
 *  recordingUrl: string | null,
 *  recordingEmpty: boolean,
 *  analyserNode: AnalyserNode | null,
 *  error: string | null,
 *  requestPermission: () => Promise<void>,
 *  startRecording: () => Promise<void>,
 *  stopRecording: () => void,
 *  reset: () => void,
 * }}
 */
export function useVoiceRecorder() {
  const [permissionState, setPermissionState] = useState('prompt')
  const [status, setStatus] = useState('idle')
  const [recordingBlob, setRecordingBlob] = useState(null)
  const [recordingUrl, setRecordingUrl] = useState(null)
  const [recordingEmpty, setRecordingEmpty] = useState(false)
  const [analyserNode, setAnalyserNode] = useState(null)
  const [error, setError] = useState(null)

  const streamRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const audioContextRef = useRef(null)
  const sourceNodeRef = useRef(null)
  const analyserRef = useRef(null)

  useEffect(() => {
    if (!recordingBlob) {
      setRecordingUrl(null)
      return undefined
    }
    const u = URL.createObjectURL(recordingBlob)
    setRecordingUrl(u)
    return () => {
      URL.revokeObjectURL(u)
    }
  }, [recordingBlob])

  const cleanup = useCallback(async () => {
    const rec = recorderRef.current
    recorderRef.current = null

    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop()
      } catch {
        // ignore
      }
    }

    const stream = streamRef.current
    streamRef.current = null
    if (stream) {
      for (const t of stream.getTracks()) {
        try {
          t.stop()
        } catch {
          // ignore
        }
      }
    }

    try {
      analyserRef.current?.disconnect()
    } catch {
      // ignore
    }
    try {
      sourceNodeRef.current?.disconnect()
    } catch {
      // ignore
    }

    analyserRef.current = null
    sourceNodeRef.current = null
    setAnalyserNode(null)

    const ctx = audioContextRef.current
    audioContextRef.current = null
    if (ctx && ctx.state !== 'closed') {
      try {
        await ctx.close()
      } catch {
        // ignore
      }
    }
  }, [])

  const requestPermission = useCallback(async () => {
    console.log('[VoiceRecorder] requestPermission llamado')
    setError(null)

    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissionState('denied')
      setError('getUserMedia no disponible en este navegador')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log('[VoiceRecorder] stream obtenido', stream)
      for (const t of stream.getTracks()) t.stop()
      setPermissionState('granted')
    } catch (e) {
      setPermissionState('denied')
      setError(e instanceof Error ? e.message : 'Permiso de micrófono denegado')
    }
  }, [])

  const startRecording = useCallback(async () => {
    console.log('[VoiceRecorder] startRecording llamado')
    setError(null)
    setStatus('idle')
    setRecordingBlob(null)
    setRecordingEmpty(false)
    chunksRef.current = []

    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissionState('denied')
      setError('getUserMedia no disponible en este navegador')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log('[VoiceRecorder] stream obtenido', stream)
      streamRef.current = stream
      setPermissionState('granted')

      const mimeType = pickRecordingMimeType()
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)
      recorderRef.current = recorder
      console.log('[VoiceRecorder] MediaRecorder creado', recorder.state)

      recorder.ondataavailable = (event) => {
        console.log('[VoiceRecorder] chunk recibido', event.data?.size ?? 0)
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data)
      }

      recorder.onerror = (ev) => {
        setError(String(ev?.error?.message ?? 'Error de grabación'))
      }

      recorder.onstop = () => {
        const mime = recorder.mimeType || 'audio/webm'
        const parts = chunksRef.current
        chunksRef.current = []
        const blob = parts.length ? new Blob(parts, { type: mime }) : null
        if (blob) {
          console.log('[VoiceRecorder] Blob creado', blob.size, blob.type)
        } else {
          console.log('[VoiceRecorder] Blob creado', 0, '(sin blob)')
        }
        if (blob && blob.size > 0) {
          setRecordingEmpty(false)
          setRecordingBlob(blob)
        } else {
          setRecordingEmpty(true)
          setRecordingBlob(null)
        }

        cleanup()
          .catch(() => {})
          .finally(() => {
            setStatus('celebrating')
          })
      }

      const AudioContextCtor = window.AudioContext || window.webkitAudioContext
      if (!AudioContextCtor) {
        // Si no hay WebAudio, igual grabamos sin visualización.
        setAnalyserNode(null)
        analyserRef.current = null
        sourceNodeRef.current = null
        audioContextRef.current = null
      } else {
        const ctx = new AudioContextCtor()
        audioContextRef.current = ctx
        try {
          if (ctx.state === 'suspended') {
            await ctx.resume()
          }
        } catch {
          // Sin resume el analizador suele quedar en silencio; la grabación sigue.
        }
        const source = ctx.createMediaStreamSource(stream)
        sourceNodeRef.current = source
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = 0.65
        analyserRef.current = analyser
        source.connect(analyser)
        setAnalyserNode(analyser)
      }

      recorder.start(RECORDING_TIMESLICE_MS)
      setStatus('recording')
    } catch (e) {
      setPermissionState('denied')
      setStatus('idle')
      setError(e instanceof Error ? e.message : 'No se pudo iniciar la grabación')
    }
  }, [cleanup])

  const stopRecording = useCallback(() => {
    console.log(
      '[VoiceRecorder] stopRecording llamado, chunks:',
      chunksRef.current.length,
    )
    const rec = recorderRef.current
    if (!rec) return
    if (rec.state === 'inactive') return
    try {
      // Asegura un último chunk antes de stop en navegadores que no lo envían solos.
      if (rec.state === 'recording' && typeof rec.requestData === 'function') {
        rec.requestData()
      }
    } catch {
      // ignore
    }
    try {
      rec.stop()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo detener la grabación')
    }
  }, [])

  const reset = useCallback(() => {
    setError(null)
    setStatus('idle')
    setRecordingBlob(null)
    setRecordingEmpty(false)
    chunksRef.current = []
    cleanup().catch(() => {})
  }, [cleanup])

  useEffect(() => {
    return () => {
      cleanup().catch(() => {})
    }
  }, [cleanup])

  return {
    permissionState,
    status,
    recordingUrl,
    recordingEmpty,
    analyserNode,
    error,
    requestPermission,
    startRecording,
    stopRecording,
    reset,
  }
}

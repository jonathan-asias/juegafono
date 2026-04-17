import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Grabación de voz (Fase 6): permisos + MediaRecorder.
 * Principio pedagógico + privacidad:
 * - La grabación NO se analiza ni se compara.
 * - La grabación NO se persiste: no se guarda en estado, no se convierte a Blob, no se reproduce.
 *
 * @returns {{
 *  permissionState: 'granted' | 'denied' | 'prompt',
 *  status: 'idle' | 'recording' | 'celebrating',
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
  const [analyserNode, setAnalyserNode] = useState(null)
  const [error, setError] = useState(null)

  const streamRef = useRef(null)
  const recorderRef = useRef(null)
  const audioContextRef = useRef(null)
  const sourceNodeRef = useRef(null)
  const analyserRef = useRef(null)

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
    setError(null)

    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissionState('denied')
      setError('getUserMedia no disponible en este navegador')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      for (const t of stream.getTracks()) t.stop()
      setPermissionState('granted')
    } catch (e) {
      setPermissionState('denied')
      setError(e instanceof Error ? e.message : 'Permiso de micrófono denegado')
    }
  }, [])

  const startRecording = useCallback(async () => {
    setError(null)
    setStatus('idle')

    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissionState('denied')
      setError('getUserMedia no disponible en este navegador')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      setPermissionState('granted')

      const recorder = new MediaRecorder(stream)
      recorderRef.current = recorder

      // Privacidad: descartar inmediatamente cualquier chunk.
      recorder.ondataavailable = () => {
        // Intencionalmente vacío: NO persistir.
      }

      recorder.onerror = (ev) => {
        setError(String(ev?.error?.message ?? 'Error de grabación'))
      }

      recorder.onstop = () => {
        // Inmediatamente liberar recursos del sistema.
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
        const source = ctx.createMediaStreamSource(stream)
        sourceNodeRef.current = source
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 2048
        analyserRef.current = analyser
        source.connect(analyser)
        setAnalyserNode(analyser)
      }

      recorder.start()
      setStatus('recording')
    } catch (e) {
      setPermissionState('denied')
      setStatus('idle')
      setError(e instanceof Error ? e.message : 'No se pudo iniciar la grabación')
    }
  }, [cleanup])

  const stopRecording = useCallback(() => {
    const rec = recorderRef.current
    if (!rec) return
    if (rec.state === 'inactive') return
    try {
      rec.stop()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo detener la grabación')
    }
  }, [])

  const reset = useCallback(() => {
    setError(null)
    setStatus('idle')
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
    analyserNode,
    error,
    requestPermission,
    startRecording,
    stopRecording,
    reset,
  }
}

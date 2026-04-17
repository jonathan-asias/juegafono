import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Howl } from 'howler'

const isDev = import.meta.env.DEV

function devLog(...args) {
  if (isDev) {
    // eslint-disable-next-line no-console
    console.log('[useAudioEngine]', ...args)
  }
}

/** Web Audio decodeAudioData falla con algunos MP3/M4A; HTML5 <audio> los reproduce bien. */
function preferHtml5ForSrc(src) {
  if (!src || typeof src !== 'string') return false
  return /\.(mp3|m4a|aac)$/i.test(src.split('?')[0] ?? '')
}

/**
 * Motor de audio local (sin fetch explícito): el SW sirve el archivo cacheado.
 * @param {string | undefined | null} audioSrc
 */
export function useAudioEngine(audioSrc) {
  const soundRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(Boolean(audioSrc))
  const [hasError, setHasError] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)

  useEffect(() => {
    setHasError(false)
    setIsLoading(Boolean(audioSrc))
    setIsPlaying(false)
    setDuration(0)
    setCurrentTime(0)

    if (!audioSrc) {
      soundRef.current = null
      setIsLoading(false)
      return undefined
    }

    const html5 = preferHtml5ForSrc(audioSrc)
    devLog('init Howl', audioSrc, html5 ? '(html5)' : '(web audio)')
    const sound = new Howl({
      src: [audioSrc],
      preload: true,
      html5,
      onload: () => {
        setIsLoading(false)
        setDuration(sound.duration() || 0)
        devLog('loaded', audioSrc)
      },
      onplayerror: (_id, err) => {
        setHasError(true)
        setIsPlaying(false)
        devLog('playerror', audioSrc, err)
      },
      onloaderror: (_id, err) => {
        setIsLoading(false)
        setHasError(true)
        devLog('loaderror', audioSrc, err)
      },
      onplay: () => setIsPlaying(true),
      onpause: () => setIsPlaying(false),
      onstop: () => setIsPlaying(false),
      onend: () => {
        setIsPlaying(false)
        setCurrentTime(0)
      },
    })

    soundRef.current = sound

    return () => {
      devLog('unload', audioSrc)
      sound.unload()
      soundRef.current = null
    }
  }, [audioSrc])

  const play = useCallback(() => {
    if (!soundRef.current || hasError) return
    soundRef.current.play()
  }, [hasError])

  const pause = useCallback(() => {
    soundRef.current?.pause()
  }, [])

  const stop = useCallback(() => {
    soundRef.current?.stop()
    setCurrentTime(0)
  }, [])

  const seek = useCallback((seconds) => {
    if (!soundRef.current) return
    soundRef.current.seek(seconds)
    setCurrentTime(seconds)
  }, [])

  // Mantener currentTime aproximado cuando suena (Howler no expone un subscribe simple).
  useEffect(() => {
    if (!isPlaying) {
      setCurrentTime(soundRef.current?.seek() ?? 0)
      return undefined
    }
    const id = window.setInterval(() => {
      const s = soundRef.current?.seek()
      if (typeof s === 'number') setCurrentTime(s)
    }, 250)
    return () => window.clearInterval(id)
  }, [isPlaying])

  return useMemo(
    () => ({
      play,
      pause,
      stop,
      seek,
      duration,
      currentTime,
      isPlaying,
      isLoading,
      hasError,
    }),
    [
      play,
      pause,
      stop,
      seek,
      duration,
      currentTime,
      isPlaying,
      isLoading,
      hasError,
    ],
  )
}

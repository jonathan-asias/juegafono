import { renderHook, act } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'

let lastHowl = null

vi.mock('howler', () => {
  class HowlMock {
    constructor(opts) {
      this._opts = opts
      this._unloaded = false
      this._seek = 0
      lastHowl = this
    }
    play() {
      this._opts?.onplay?.()
    }
    pause() {
      this._opts?.onpause?.()
    }
    stop() {
      this._opts?.onstop?.()
    }
    unload() {
      this._unloaded = true
    }
    seek(v) {
      if (typeof v === 'number') this._seek = v
      return this._seek
    }
    duration() {
      return 1.23
    }
  }
  return { Howl: HowlMock }
})

import { useAudioEngine } from '../../src/features/audio/useAudioEngine.js'

describe('useAudioEngine', () => {
  beforeEach(() => {
    lastHowl = null
  })

  it('idle: sin src no carga ni reproduce', () => {
    const { result } = renderHook(() => useAudioEngine(null))
    expect(result.current.isLoading).toBe(false)
    expect(result.current.isPlaying).toBe(false)
    expect(result.current.hasError).toBe(false)
  })

  it('loading -> listo: al onload actualiza isLoading/duration', () => {
    const { result } = renderHook(() => useAudioEngine('/a.mp3'))
    expect(result.current.isLoading).toBe(true)
    expect(lastHowl).not.toBeNull()

    act(() => {
      lastHowl._opts.onload()
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.duration).toBeGreaterThan(0)
    expect(result.current.hasError).toBe(false)
  })

  it('playing: play/pause actualizan isPlaying', () => {
    const { result } = renderHook(() => useAudioEngine('/a.mp3'))
    act(() => lastHowl._opts.onload())

    act(() => result.current.play())
    expect(result.current.isPlaying).toBe(true)

    act(() => result.current.pause())
    expect(result.current.isPlaying).toBe(false)
  })

  it('error: onloaderror pone hasError y bloquea play', () => {
    const { result } = renderHook(() => useAudioEngine('/a.mp3'))

    act(() => {
      lastHowl._opts.onloaderror(1, new Error('fail'))
    })
    expect(result.current.isLoading).toBe(false)
    expect(result.current.hasError).toBe(true)

    act(() => result.current.play())
    expect(result.current.isPlaying).toBe(false)
  })

  it('cleanup: al unmount hace unload del Howl', () => {
    const { unmount } = renderHook(() => useAudioEngine('/a.mp3'))
    expect(lastHowl._unloaded).toBe(false)
    unmount()
    expect(lastHowl._unloaded).toBe(true)
  })
})


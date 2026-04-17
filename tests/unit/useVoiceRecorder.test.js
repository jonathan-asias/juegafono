import { renderHook, act } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { useVoiceRecorder } from '../../src/features/interaction/useVoiceRecorder.js'

function makeStream() {
  const trackStop = vi.fn()
  return {
    getTracks: () => [{ stop: trackStop }],
    __trackStop: trackStop,
  }
}

class MediaRecorderMock {
  static isTypeSupported() {
    return true
  }

  constructor(stream, options = {}) {
    this.stream = stream
    this.mimeType = options.mimeType ?? ''
    this.state = 'inactive'
    this.ondataavailable = null
    this.onerror = null
    this.onstop = null
  }

  start() {
    this.state = 'recording'
  }

  requestData() {}

  stop() {
    this.state = 'inactive'
    this.ondataavailable?.({
      data: new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/webm' }),
    })
    this.onstop?.()
  }
}

function installWebAudioMocks() {
  const analyserDisconnect = vi.fn()
  const sourceDisconnect = vi.fn()
  const close = vi.fn().mockResolvedValue(undefined)

  class AudioContextMock {
    constructor() {
      this.state = 'running'
    }
    createMediaStreamSource() {
      return { connect: vi.fn(), disconnect: sourceDisconnect }
    }
    createAnalyser() {
      return { fftSize: 0, disconnect: analyserDisconnect }
    }
    async close() {
      this.state = 'closed'
      await close()
    }
  }

  return { AudioContextMock, analyserDisconnect, sourceDisconnect, close }
}

describe('useVoiceRecorder', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    global.MediaRecorder = MediaRecorderMock
  })

  it('permission granted: requestPermission setea granted', async () => {
    const stream = makeStream()
    navigator.mediaDevices = {
      getUserMedia: vi.fn().mockResolvedValue(stream),
    }

    const { result } = renderHook(() => useVoiceRecorder())

    await act(async () => {
      await result.current.requestPermission()
    })

    expect(result.current.permissionState).toBe('granted')
    expect(stream.__trackStop).toHaveBeenCalledTimes(1)
  })

  it('permission denied: requestPermission setea denied', async () => {
    navigator.mediaDevices = {
      getUserMedia: vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')),
    }

    const { result } = renderHook(() => useVoiceRecorder())

    await act(async () => {
      await result.current.requestPermission()
    })

    expect(result.current.permissionState).toBe('denied')
  })

  it('start/stop: recording -> celebrating y cleanup libera recursos', async () => {
    const stream = makeStream()
    navigator.mediaDevices = {
      getUserMedia: vi.fn().mockResolvedValue(stream),
    }

    const { AudioContextMock, analyserDisconnect, sourceDisconnect, close } =
      installWebAudioMocks()
    global.AudioContext = AudioContextMock

    const { result } = renderHook(() => useVoiceRecorder())

    await act(async () => {
      await result.current.startRecording()
    })

    expect(result.current.status).toBe('recording')
    expect(result.current.permissionState).toBe('granted')
    expect(result.current.analyserNode).not.toBeNull()

    expect(typeof result.current.analyserNode).toBe('object')
    await act(async () => {
      result.current.stopRecording()
    })

    expect(result.current.status).toBe('celebrating')
    expect(result.current.analyserNode).toBeNull()
    expect(stream.__trackStop).toHaveBeenCalled()
    expect(analyserDisconnect).toHaveBeenCalled()
    expect(sourceDisconnect).toHaveBeenCalled()
    expect(close).toHaveBeenCalled()

    await act(async () => {
      await Promise.resolve()
    })

    expect(result.current.recordingEmpty).toBe(false)
    expect(result.current.recordingUrl).toMatch(/^blob:/)
  })
})


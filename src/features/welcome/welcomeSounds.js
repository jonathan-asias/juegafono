import { Howl } from 'howler'

export const SOUNDS = {
  pop: {
    src: '/assets/audio/ui/pop.mp3',
    volume: 0.4,
  },
  tap: {
    src: '/assets/audio/ui/tap.mp3',
    volume: 0.3,
  },
  whoosh: {
    src: '/assets/audio/ui/whoosh.mp3',
    volume: 0.35,
  },
}

/** @type {Partial<Record<keyof typeof SOUNDS, Howl>>} */
const cache = {}

/**
 * @param {keyof typeof SOUNDS} name
 * @returns {Howl | null}
 */
export function getWelcomeSound(name) {
  if (cache[name]) return cache[name]
  const def = SOUNDS[name]
  if (!def?.src) return null
  try {
    const sound = new Howl({
      src: [def.src],
      volume: def.volume,
      html5: false,
      preload: true,
    })
    sound.on('loaderror', () => {
      // fail silently
    })
    cache[name] = sound
    return sound
  } catch {
    return null
  }
}

/**
 * @param {keyof typeof SOUNDS} name
 */
export function playWelcomeSound(name) {
  try {
    getWelcomeSound(name)?.play()
  } catch {
    // fail silently
  }
}


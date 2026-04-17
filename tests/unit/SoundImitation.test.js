import { describe, expect, it } from 'vitest'
import { CELEBRATION_MESSAGES } from '../../src/features/interaction/celebrationMessages.js'

describe('SoundImitation celebration messages', () => {
  it('no contiene palabras negativas/prohibidas', () => {
    const forbidden = ['error', 'incorrecto', 'mal', 'intenta de nuevo']

    for (const msg of CELEBRATION_MESSAGES) {
      const lower = msg.toLowerCase()
      for (const word of forbidden) {
        expect(lower).not.toContain(word)
      }
    }
  })
})


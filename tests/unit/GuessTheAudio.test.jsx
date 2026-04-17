import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LiveAnnouncer } from '../../src/a11y/LiveAnnouncer.jsx'

vi.mock('../../src/features/audio/useAudioEngine.js', () => ({
  useAudioEngine: () => ({
    play: vi.fn(),
    stop: vi.fn(),
    hasError: false,
  }),
}))

vi.mock('../../src/shared/utils/storage.js', () => ({
  useGameHistory: () => ({
    isFirstTime: true,
    markPlayed: vi.fn().mockResolvedValue(undefined),
  }),
}))

vi.mock('../../src/features/regions/regions.data.js', async () => {
  const actual = await vi.importActual('../../src/features/regions/regions.data.js')
  return {
    ...actual,
    findAnimalById: (id) => ({
      id,
      name: `Animal ${id}`,
      scientificName: 'x',
      type: 'secundario',
      audioSrc: '/x.mp3',
      imageSrc: '/x.png',
      funFact: 'x',
      audioDescription: 'x',
    }),
  }
})

import { GuessTheAudio } from '../../src/features/game/GuessTheAudio.jsx'

describe('GuessTheAudio', () => {
  it('usa ícono + texto (no solo color), anuncia por aria-live, y resetea con “Jugar otra vez”', async () => {
    const user = userEvent.setup()

    const region = {
      id: 'amazonia',
      slug: 'amazonia',
      name: 'Amazonía',
      emoji: '🌿',
      available: true,
      colorVar: '--color-region-amazonia',
      colorVarLight: '--color-region-amazonia-light',
      colorVarAccent: '--color-region-amazonia-accent',
      shortDescription: 'x',
      longDescription: 'x',
      soundscape: 'x',
      printableAsset: '/x.pdf',
      animals: [
        {
          id: 'correct',
          name: 'Delfín',
          scientificName: 'Inia',
          type: 'representativo',
          audioSrc: '/a.mp3',
          imageSrc: '/a.png',
          funFact: 'x',
          audioDescription: 'x',
        },
      ],
      game: {
        type: 'guess-audio',
        question: '¿Qué animal hace este sonido?',
        distractorAnimalIds: ['d1', 'd2'],
      },
    }

    render(
      <LiveAnnouncer>
        <GuessTheAudio region={region} />
      </LiveAnnouncer>,
    )

    // Elegir opción (solo hay 1 correcta + distractores mockeados)
    const options = screen.getAllByRole('radio')
    expect(options.length).toBeGreaterThan(0)

    await user.click(options[0])

    // Feedback: ícono visible + texto (sr-only y mensaje)
    const emojiSpans = screen.getAllByText(/✅|⛔/u)
    expect(emojiSpans.length).toBeGreaterThan(0)
    const feedback = screen.getAllByText(/La respuesta era:|¡Bien escuchado!/i)
    expect(feedback.length).toBeGreaterThan(0)

    // aria-live assertive debe anunciar resultado
    const assertive = document.querySelector('[aria-live="assertive"]')
    expect(assertive?.textContent).toMatch(/Correcto\.|Incorrecto\./)

    // Reset
    await user.click(screen.getByRole('button', { name: /jugar otra vez/i }))
    // Vuelve a mostrar icono de búsqueda en las opciones (🔎) y desaparece el botón
    expect(screen.queryAllByRole('button', { name: /jugar otra vez/i })).toHaveLength(0)
    expect(screen.getAllByText('🔎').length).toBeGreaterThan(0)
  })
})


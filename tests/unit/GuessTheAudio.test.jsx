import { render, screen, within } from '@testing-library/react'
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
          id: 'jaguar',
          name: 'Jaguar',
          scientificName: 'Panthera onca',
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
    const jaguarOption = screen.getByRole('radio', { name: 'Jaguar' })
    await user.click(jaguarOption)

    // aria-live assertive debe anunciar resultado
    const assertive = document.querySelector('[aria-live="assertive"]')
    expect(assertive?.textContent).toMatch(/Correcto\.|Incorrecto\./)

    // Feedback visible: borde/ícono + texto sr-only dentro de la opción correcta
    const revealedJaguar = screen.getByRole('radio', { name: /Jaguar — ¡correcto!/i })
    expect(within(revealedJaguar).getByText('Correcto')).toBeInTheDocument()
    expect(revealedJaguar.querySelector('svg')).toBeTruthy()

    // Reset
    await user.click(screen.getByRole('button', { name: /jugar otra vez/i }))
    // Vuelve al estado inicial (sin botón de reset)
    expect(screen.queryAllByRole('button', { name: /jugar otra vez/i })).toHaveLength(0)
    expect(
      screen.getByText(/Solo el audio te da la pista: la imagen es El Orejón, no el animal\./i),
    ).toBeInTheDocument()
  })
})


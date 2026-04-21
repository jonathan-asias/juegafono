/**
 * Datos de regiones (Fase 3).
 *
 * - `REGIONS` siempre contiene las 5 regiones (para renderizar 5 tarjetas).
 * - Solo Amazonía está poblada por ahora (`available: true`).
 * - Andes/Caribe/Pacífico/Orinoquía quedan como stubs válidos (`available: false`).
 *   Están completos a nivel de schema, pero con contenido placeholder y `animals: []`.
 * @typedef {'representativo' | 'secundario'} AnimalType
 * @typedef {{ id: string, name: string, scientificName: string, type: AnimalType, audioSrc: string, imageSrc: string, funFact: string, audioDescription: string }} Animal
 * @typedef {{ id: string, name: string, slug: string, emoji: string, available: boolean, imageSrc?: string, shortDescription: string, longDescription: string, soundscape: string, animals: Animal[], game: { type: 'guess-audio', question: string, distractorAnimalIds: string[] }, printableAsset: string }} Region
 */

/** @type {Region[]} */
export const REGIONS = [
  {
    id: 'amazonia',
    name: 'Amazonía',
    slug: 'amazonia',
    emoji: '🌿',
    available: true,
    imageSrc: '/assets/images/amazonia/amazonia.png',
    shortDescription: 'Selva y ríos con sonidos únicos de fauna y agua.',
    longDescription:
      'La Amazonía colombiana es un mosaico de selva y ríos. Aquí conviven animales que cantan, saltan y nadan, creando una orquesta natural para explorar con calma.',
    soundscape:
      'Escucharás agua corriendo, insectos rítmicos y llamadas lejanas de animales entre los árboles.',
    animals: [
      {
        id: 'jaguar',
        name: 'Jaguar',
        scientificName: 'Panthera onca',
        type: 'representativo',
        audioSrc: '/assets/audio/amazonia/jaguar.mp3',
        imageSrc: '/assets/images/amazonia/jaguar.png',
        funFact: '¡Es el felino más grande de América!',
        audioDescription:
          'Rugido profundo y poderoso del jaguar en la selva amazónica',
      },
      {
        id: 'mono-churuco',
        name: 'Mono churuco',
        scientificName: 'Lagothrix lagothricha',
        type: 'secundario',
        audioSrc: '/assets/audio/amazonia/mono-churuco.mp3',
        imageSrc: '/assets/images/amazonia/mono-churuco.png',
        funFact: '¡Usa su cola como una quinta mano!',
        audioDescription:
          'Vocalizaciones agudas y gruñidos del mono churuco entre los árboles',
      },
    ],
    game: {
      type: 'guess-audio',
      question: '¿Qué animal hace este sonido?',
      distractorAnimalIds: ['condor-andes', 'guacamaya-caribe'],
    },
    printableAsset: '/assets/printables/amazonia-colorear.pdf',
  },
  // ──────────────────────────────────────────────────────────────────────────
  // Stubs (schema completo, contenido placeholder)
  // Fase 3/4 completará: `animals`, `soundscape`, `game.distractorAnimalIds`
  // y los assets reales en `/assets/...`.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 'andes',
    name: 'Andes',
    slug: 'andes',
    emoji: '⛰️',
    available: false,
    imageSrc: '/assets/images/andes/andes.png',
    shortDescription: 'Montañas y páramos con viento, aves y agua.',
    longDescription: 'Próximamente: páramos, bosques de niebla y aves.',
    soundscape: 'Próximamente.',
    animals: [],
    game: {
      type: 'guess-audio',
      question: 'Próximamente',
      distractorAnimalIds: [],
    },
    printableAsset: '/assets/printables/andes-colorear.pdf',
  },
  {
    id: 'caribe',
    name: 'Caribe',
    slug: 'caribe',
    emoji: '🌊',
    available: false,
    imageSrc: '/assets/images/caribe/caribe.png',
    shortDescription: 'Mar, playa y manglares llenos de ritmos tropicales.',
    longDescription: 'Próximamente: manglares, playas y aves playeras.',
    soundscape: 'Próximamente.',
    animals: [],
    game: {
      type: 'guess-audio',
      question: 'Próximamente',
      distractorAnimalIds: [],
    },
    printableAsset: '/assets/printables/caribe-colorear.pdf',
  },
  {
    id: 'pacifico',
    name: 'Pacífico',
    slug: 'pacifico',
    emoji: '🥁',
    available: false,
    imageSrc: 'assets/images/pacifico/pacífico.png',
    shortDescription: 'Chirimía, mar y selva húmeda con mucha vida.',
    longDescription: 'Próximamente: selva húmeda y cultura sonora del Pacífico.',
    soundscape: 'Próximamente.',
    animals: [],
    game: {
      type: 'guess-audio',
      question: 'Próximamente',
      distractorAnimalIds: [],
    },
    printableAsset: '/assets/printables/pacifico-colorear.pdf',
  },
  {
    id: 'orinoquia',
    name: 'Orinoquía',
    slug: 'orinoquia',
    emoji: '🌅',
    available: false,
    imageSrc: '/assets/images/orinoquia/oriniquia.png',
    shortDescription: 'Llanos amplios con vientos, aves y sabanas.',
    longDescription: 'Próximamente: llanos, ríos y cantos al amanecer.',
    soundscape: 'Próximamente.',
    animals: [],
    game: {
      type: 'guess-audio',
      question: 'Próximamente',
      distractorAnimalIds: [],
    },
    printableAsset: '/assets/printables/orinoquia-colorear.pdf',
  },
]

/** Animales “fantasma” para distractores del juego (hasta completar regiones). */
export const STUB_ANIMALS_FOR_GAME = [
  {
    id: 'condor-andes',
    name: 'Cóndor andino (stub)',
    scientificName: 'Vultur gryphus',
    type: 'representativo',
    audioSrc: '/assets/audio/amazonia/mono-churuco.mp3',
    imageSrc: '/assets/images/amazonia/mono-churuco.png',
    funFact: 'Próximamente: un ave enorme y majestuosa.',
    audioDescription: 'Sonido placeholder para el juego.',
  },
  {
    id: 'guacamaya-caribe',
    name: 'Guacamaya (stub)',
    scientificName: 'Ara ararauna',
    type: 'representativo',
    audioSrc: '/assets/audio/amazonia/jaguar.mp3',
    imageSrc: '/assets/images/amazonia/jaguar.png',
    funFact: 'Próximamente: plumas de colores brillantes.',
    audioDescription: 'Sonido placeholder para el juego.',
  },
]

/**
 * @param {string} slug
 * @returns {Region | undefined}
 */
export function getRegionBySlug(slug) {
  return REGIONS.find((r) => r.slug === slug)
}

/**
 * @param {string} animalId
 * @returns {Animal | undefined}
 */
export function findAnimalById(animalId) {
  for (const r of REGIONS) {
    const hit = r.animals.find((a) => a.id === animalId)
    if (hit) return hit
  }
  return STUB_ANIMALS_FOR_GAME.find((a) => a.id === animalId)
}

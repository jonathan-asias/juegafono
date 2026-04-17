/**
 * Datos de regiones (Fase 3).
 *
 * - `REGIONS` siempre contiene las 5 regiones (para renderizar 5 tarjetas).
 * - Solo Amazonía está poblada por ahora (`available: true`).
 * - Andes/Caribe/Pacífico/Orinoquía quedan como stubs válidos (`available: false`).
 *   Están completos a nivel de schema, pero con contenido placeholder y `animals: []`.
 * @typedef {'representativo' | 'secundario'} AnimalType
 * @typedef {{ id: string, name: string, scientificName: string, type: AnimalType, audioSrc: string, imageSrc: string, funFact: string, audioDescription: string }} Animal
 * @typedef {{ id: string, name: string, slug: string, emoji: string, available: boolean, colorVar: string, colorVarLight: string, colorVarAccent: string, shortDescription: string, longDescription: string, soundscape: string, animals: Animal[], game: { type: 'guess-audio', question: string, distractorAnimalIds: string[] }, printableAsset: string }} Region
 */

/** @type {Region[]} */
export const REGIONS = [
  {
    id: 'amazonia',
    name: 'Amazonía',
    slug: 'amazonia',
    emoji: '🌿',
    available: true,
    colorVar: '--color-region-amazonia',
    colorVarLight: '--color-region-amazonia-light',
    colorVarAccent: '--color-region-amazonia-accent',
    shortDescription: 'Selva y ríos con sonidos únicos de fauna y agua.',
    longDescription:
      'La Amazonía colombiana es un mosaico de selva y ríos. Aquí conviven animales que cantan, saltan y nadan, creando una orquesta natural para explorar con calma.',
    soundscape:
      'Escucharás agua corriendo, insectos rítmicos y llamadas lejanas de animales entre los árboles.',
    animals: [
      {
        id: 'delfin-rosado',
        name: 'Delfín rosado del Amazonas',
        scientificName: 'Inia geoffrensis',
        type: 'representativo',
        audioSrc: '/assets/audio/amazonia/delfin-rosado.mp3',
        imageSrc: '/assets/images/amazonia/delfin-rosado.png',
        funFact: '¡Su color rosado lo hace muy especial en el río!',
        audioDescription:
          'Sonidos suaves de respiración y silbidos agudos cerca del agua.',
      },
      {
        id: 'rana-dardo',
        name: 'Rana dardo venenoso',
        scientificName: 'Dendrobates tinctorius',
        type: 'secundario',
        audioSrc: '/assets/audio/amazonia/rana-dardo.mp3',
        imageSrc: '/assets/images/amazonia/rana-dardo.png',
        funFact: 'Sus colores brillantes avisan: “mírame con respeto”.',
        audioDescription:
          'Chirridos cortos y repetidos en el sotobosque húmedo.',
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
    colorVar: '--color-region-andes',
    colorVarLight: '--color-region-andes-light',
    colorVarAccent: '--color-region-andes-accent',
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
    colorVar: '--color-region-caribe',
    colorVarLight: '--color-region-caribe-light',
    colorVarAccent: '--color-region-caribe-accent',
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
    colorVar: '--color-region-pacifico',
    colorVarLight: '--color-region-pacifico-light',
    colorVarAccent: '--color-region-pacifico-accent',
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
    colorVar: '--color-region-orinoquia',
    colorVarLight: '--color-region-orinoquia-light',
    colorVarAccent: '--color-region-orinoquia-accent',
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
    audioSrc: '/assets/audio/amazonia/rana-dardo.mp3',
    imageSrc: '/assets/images/amazonia/rana-dardo.png',
    funFact: 'Próximamente: un ave enorme y majestuosa.',
    audioDescription: 'Sonido placeholder para el juego.',
  },
  {
    id: 'guacamaya-caribe',
    name: 'Guacamaya (stub)',
    scientificName: 'Ara ararauna',
    type: 'representativo',
    audioSrc: '/assets/audio/amazonia/delfin-rosado.mp3',
    imageSrc: '/assets/images/amazonia/delfin-rosado.png',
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

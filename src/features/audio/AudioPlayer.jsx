import PropTypes from 'prop-types'
import { SoundButton } from './SoundButton.jsx'

/**
 * Lista simple de sonidos por animal (Fase 4–5 ampliará secuencia / cola).
 * @param {{ region: import('../regions/regions.data.js').Region }} props
 */
export function AudioPlayer({ region }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {region.animals.map((animal) => (
        <div
          key={animal.id}
          className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-start gap-4">
            <img
              src={animal.imageSrc}
              alt={`Ilustración de ${animal.name}`}
              width={96}
              height={96}
              className="h-24 w-24 rounded-xl object-cover"
              loading="lazy"
              decoding="async"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-stone-900">{animal.name}</p>
              <p className="mt-1 text-xs text-stone-600">{animal.scientificName}</p>
              <p className="mt-2 text-sm text-stone-700">{animal.funFact}</p>
              <div className="mt-4">
                <SoundButton
                  labelAnimalName={animal.name}
                  audioSrc={animal.audioSrc}
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

AudioPlayer.propTypes = {
  region: PropTypes.shape({
    animals: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        scientificName: PropTypes.string.isRequired,
        imageSrc: PropTypes.string.isRequired,
        funFact: PropTypes.string.isRequired,
        audioSrc: PropTypes.string.isRequired,
      }),
    ).isRequired,
  }).isRequired,
}

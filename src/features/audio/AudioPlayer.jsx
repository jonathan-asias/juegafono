import PropTypes from 'prop-types'
import { SoundButton } from './SoundButton.jsx'

/**
 * Lista simple de sonidos por animal (Fase 4–5 ampliará secuencia / cola).
 * @param {{ region: import('../regions/regions.data.js').Region }} props
 */
export function AudioPlayer({ region }) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-md sm:grid-cols-2">
      {region.animals.map((animal) => (
        <div
          key={animal.id}
          className="min-w-0 rounded-xl border p-md"
          style={{
            borderRadius: 'var(--radius-lg)',
            borderColor: 'rgba(44,36,22,0.1)',
            backgroundColor: 'var(--color-bg-card)',
          }}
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
              <p className="font-body text-body font-semibold text-ink">{animal.name}</p>
              <p className="mt-xs break-words font-body text-small italic text-ink-muted">
                {animal.scientificName}
              </p>
              <p className="mt-sm font-body text-body text-ink-soft">{animal.funFact}</p>
              <div className="mt-md">
                <SoundButton
                  labelAnimalName={animal.name}
                  audioSrc={animal.audioSrc}
                  regionSlug={region.slug}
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

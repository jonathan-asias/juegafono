import PropTypes from 'prop-types'
import { REGIONS } from './regions.data.js'
import { RegionCard } from './RegionCard.jsx'

/**
 * Pantalla home: composición de 5 tarjetas (no mapa geográfico).
 * Sin animación de entrada en el primer render (evita estimulación sin interacción previa).
 * @param {{ onSelectRegion: (slug: string) => void }} props
 */
export function RegionMap({ onSelectRegion }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8 text-center">
        <p className="text-sm font-medium text-emerald-900">Juegáfono</p>
        <h1 className="mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
          Explora sonidos de Colombia
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-stone-700">
          Elige una región. Un adulto puede acompañarte mientras escuchas e
          imitas.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REGIONS.map((region) => (
          <div key={region.id}>
            <RegionCard
              region={region}
              onSelect={() => {
                if (region.available) onSelectRegion(region.slug)
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

RegionMap.propTypes = {
  onSelectRegion: PropTypes.func.isRequired,
}

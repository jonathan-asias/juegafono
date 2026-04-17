import PropTypes from 'prop-types'
import { getRegionBySlug } from './regions.data.js'
import { AudioPlayer } from '../audio/AudioPlayer.jsx'
import { SoundImitation } from '../interaction/SoundImitation.jsx'
import { GuessTheAudio } from '../game/GuessTheAudio.jsx'
import { ProgressIndicator } from '../../shared/components/ProgressIndicator.jsx'

/**
 * Pantalla de región: ESCUCHA → IMITA → JUEGA (scroll natural).
 * @param {{ slug: string, onBack: () => void }} props
 */
export function RegionDetail({ slug, onBack }) {
  const region = getRegionBySlug(slug)

  if (!region) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p>No se encontró la región.</p>
        <button type="button" className="mt-4 underline" onClick={onBack}>
          Volver
        </button>
      </div>
    )
  }

  const escuchaId = `section-escucha-${region.id}`
  const imitaId = `section-imita-${region.id}`
  const juegaId = `section-juega-${region.id}`

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="sticky top-0 z-40 -mx-4 mb-6 flex items-start justify-between gap-4 border-b border-stone-200 bg-white/90 px-4 py-4 backdrop-blur">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-900 text-2xl text-emerald-50"
            aria-label="Juegáfono"
          >
            🎧
          </div>

          <div className="min-w-0">
            <p className="text-sm text-stone-600">Región</p>
            <h1 className="truncate text-3xl font-bold text-stone-900">
              <span className="mr-2" role="img" aria-hidden="true">
                {region.emoji}
              </span>
              {region.name}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-12 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900"
            aria-label="Ir al inicio (mapa de regiones)"
          >
            Inicio
          </button>
        </div>
      </header>

      <p className="text-stone-800">{region.longDescription}</p>

      <div className="mt-8">
        <ProgressIndicator />
      </div>

      <section
        id={escuchaId}
        className="mt-10 scroll-mt-8"
        aria-labelledby={`${escuchaId}-title`}
      >
        <h2 id={`${escuchaId}-title`} className="text-2xl font-bold text-stone-900">
          Escucha
        </h2>
        <p className="mt-2 text-stone-700">{region.soundscape}</p>
        <div className="mt-6">
          <AudioPlayer region={region} />
        </div>
      </section>

      <section
        id={imitaId}
        className="mt-12 scroll-mt-8"
        aria-labelledby={`${imitaId}-title`}
      >
        <h2 id={`${imitaId}-title`} className="text-2xl font-bold text-stone-900">
          Imita
        </h2>
        <div className="mt-6">
          <SoundImitation
            animal={region.animals.find((a) => a.type === 'representativo')}
          />
        </div>
      </section>

      <section
        id={juegaId}
        className="mt-12 scroll-mt-8 pb-16"
        aria-labelledby={`${juegaId}-title`}
      >
        <h2 id={`${juegaId}-title`} className="text-2xl font-bold text-stone-900">
          Juega
        </h2>
        <div className="mt-6">
          <GuessTheAudio region={region} />
        </div>
      </section>
    </div>
  )
}

RegionDetail.propTypes = {
  slug: PropTypes.string.isRequired,
  onBack: PropTypes.func.isRequired,
}

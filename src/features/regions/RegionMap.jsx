import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { REGIONS } from './regions.data.js'
import { RegionCard } from './RegionCard.jsx'
import WelcomeOrejon from '../welcome/WelcomeOrejon.jsx'
import { getAppSetting } from '../../shared/utils/storage.js'

/**
 * Pantalla home: composición de 5 tarjetas (no mapa geográfico).
 * Sin animación de entrada en el primer render (evita estimulación sin interacción previa).
 * @param {{ onSelectRegion: (slug: string) => void }} props
 */
export function RegionMap({ onSelectRegion }) {
  const [welcomeCollapsed, setWelcomeCollapsed] = useState(false)
  const [ready, setReady] = useState(false)
  const forceWelcome =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('welcome') === '1'

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const seen = await getAppSetting('hasSeenWelcome')
      const collapsed = await getAppSetting('welcomePanelCollapsed')
      if (cancelled) return
      if (forceWelcome) {
        setWelcomeCollapsed(false)
      } else if (seen) {
        setWelcomeCollapsed(collapsed !== false)
      } else {
        setWelcomeCollapsed(Boolean(collapsed))
      }
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [forceWelcome])

  return (
    <div className="mx-auto min-w-0 max-w-6xl px-5 pb-xl">
      <header className="pt-xl text-center">
        <h1 className="mx-auto max-w-full whitespace-pre-line break-words font-display text-h1 font-semibold text-ink">
          {'Explora los sonidos\nde Colombia'}
        </h1>
        <p className="mx-auto mt-sm max-w-2xl break-words font-body text-body text-ink-soft">
          Escucha, imita y juega con los animales de cada región
        </p>
      </header>

      {ready ? (
        <div className="mt-lg">
          <WelcomeOrejon
            defaultCollapsed={welcomeCollapsed}
            onDone={() => {
              setWelcomeCollapsed(true)
            }}
          />
        </div>
      ) : null}

      <div
        className={[
          'mt-xl grid min-w-0 max-w-full grid-cols-1 gap-md',
          'sm:grid-cols-2',
          'lg:flex lg:flex-nowrap lg:gap-md lg:overflow-x-auto lg:pb-sm lg:pt-sm',
          'lg:snap-x lg:snap-mandatory',
        ].join(' ')}
      >
        {REGIONS.map((region) => (
          <div
            key={region.id}
            className="lg:min-w-[320px] lg:snap-start"
          >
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

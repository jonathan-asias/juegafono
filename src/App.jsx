import { useEffect, useState } from 'react'
import { RegionMap } from './features/regions/RegionMap.jsx'
import { RegionDetail } from './features/regions/RegionDetail.jsx'
import { SplashScreen } from './features/splash/SplashScreen.jsx'
import { checkA11y } from './a11y/a11y-audit.js'

/**
 * Raíz de la app: mapa de regiones o detalle de una región (máx. 2 niveles).
 */
export default function App() {
  const [selectedSlug, setSelectedSlug] = useState(null)
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    document.title = selectedSlug
      ? `Juegáfono — ${selectedSlug}`
      : 'Juegáfono — Mapa de regiones'
  }, [selectedSlug])

  useEffect(() => {
    checkA11y().catch(() => {})
  })

  return (
    <>
      {showSplash ? <SplashScreen onDone={() => setShowSplash(false)} /> : null}
      {selectedSlug ? (
        <RegionDetail slug={selectedSlug} onBack={() => setSelectedSlug(null)} />
      ) : (
        <RegionMap onSelectRegion={(slug) => setSelectedSlug(slug)} />
      )}
    </>
  )
}

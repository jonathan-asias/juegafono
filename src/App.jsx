import { useCallback, useEffect, useState } from 'react'
import { RegionMap } from './features/regions/RegionMap.jsx'
import { RegionDetail } from './features/regions/RegionDetail.jsx'
import { SplashScreen } from './features/splash/SplashScreen.jsx'
import { UpdateNotification } from './shared/components/UpdateNotification.jsx'
import { Header } from './shared/components/Header.jsx'
import { PageTransition } from './shared/components/PageTransition.jsx'
import { Footer } from './shared/components/Footer.jsx'
import { checkA11y } from './a11y/a11y-audit.js'
import { getRegionBySlug } from './features/regions/regions.data.js'

const SCREENS = {
  SPLASH: 'splash',
  MAP: 'map',
  DETAIL: 'detail',
}

/**
 * Raíz de la app: mapa de regiones o detalle de una región (máx. 2 niveles).
 */
export default function App() {
  const [screen, setScreen] = useState(SCREENS.SPLASH)
  const [selectedSlug, setSelectedSlug] = useState(null)

  useEffect(() => {
    if (screen === SCREENS.DETAIL && selectedSlug) {
      document.title = `Juegáfono — ${selectedSlug}`
      return
    }
    document.title = 'Juegáfono — Mapa de regiones'
  }, [screen, selectedSlug])

  useEffect(() => {
    checkA11y().catch(() => {})
  })

  const goToMap = useCallback(() => {
    setSelectedSlug(null)
    setScreen(SCREENS.MAP)
  }, [])

  const goToRegion = useCallback((slug) => {
    setSelectedSlug(slug)
    setScreen(SCREENS.DETAIL)
  }, [])

  const onSplashDone = useCallback(() => {
    setScreen(SCREENS.MAP)
  }, [])

  return (
    <>
      <UpdateNotification />
      {screen === SCREENS.SPLASH ? <SplashScreen onDone={onSplashDone} /> : null}

      {screen !== SCREENS.SPLASH ? (
        <Header
          title={screen === SCREENS.DETAIL ? getRegionBySlug(selectedSlug)?.name ?? 'Región' : 'Juegáfono'}
          leftAction={
            screen === SCREENS.DETAIL
              ? {
                  label: '←',
                  onPress: goToMap,
                }
              : undefined
          }
        />
      ) : null}

      <PageTransition routeKey={screen === SCREENS.DETAIL ? `detail:${selectedSlug}` : screen}>
        {screen === SCREENS.MAP ? <RegionMap onSelectRegion={goToRegion} /> : null}
        {screen === SCREENS.DETAIL ? (
          <RegionDetail slug={selectedSlug} onBack={goToMap} />
        ) : null}
      </PageTransition>

      {screen !== SCREENS.SPLASH ? <Footer /> : null}
    </>
  )
}

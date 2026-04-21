import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Workbox } from 'workbox-window'
import '@fontsource/fraunces/latin-600.css'
import '@fontsource/fraunces/latin-700.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import './styles/tokens.css'
import './styles/globals.css'
import App from './App.jsx'
import { AccessibilityProvider } from './a11y/AccessibilityProvider.jsx'

function serviceWorkerScriptURL() {
  const base = import.meta.env.BASE_URL ?? '/'
  return base.endsWith('/') ? `${base}sw.js` : `${base}/sw.js`
}

function registerAutoUpdatingServiceWorker() {
  if (!('serviceWorker' in navigator)) return

  // Singleton global para reutilizar en otros componentes (p.ej. UpdateNotification).
  if (globalThis.__JUEGAFONO_WB__) return

  const wb = new Workbox(serviceWorkerScriptURL())
  globalThis.__JUEGAFONO_WB__ = wb

  // PARTE 1 — forzar detección de actualización.
  wb.addEventListener('waiting', () => {
    wb.messageSkipWaiting()
  })

  wb.addEventListener('controlling', () => {
    window.location.reload()
  })

  // PARTE 2 — verificación periódica al volver de background.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      wb.update()
    }
  })

  wb.register({ immediate: true }).catch(() => {
    // En dev o si falla el SW: no hacemos nada.
  })
}

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('No se encontró #root en el documento')
}

registerAutoUpdatingServiceWorker()

createRoot(rootEl).render(
  <StrictMode>
    <AccessibilityProvider>
      <App />
    </AccessibilityProvider>
  </StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import App from './App.jsx'
import { registerSW } from 'virtual:pwa-register'
import { AccessibilityProvider } from './a11y/AccessibilityProvider.jsx'

registerSW({ immediate: true })

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('No se encontró #root en el documento')
}

createRoot(rootEl).render(
  <StrictMode>
    <AccessibilityProvider>
      <App />
    </AccessibilityProvider>
  </StrictMode>,
)

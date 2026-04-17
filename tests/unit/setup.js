import '@testing-library/jest-dom/vitest'

// Polyfills mínimos para JSDOM (necesarios para useReducedMotion / framer-motion).
if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    media: '',
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  })
}

// Deshabilitar auto-audit con axe durante Vitest (JSDOM no implementa canvas getContext).
globalThis.__VITEST__ = true

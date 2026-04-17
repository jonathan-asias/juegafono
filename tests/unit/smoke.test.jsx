import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../../src/App.jsx'

// Evita registrar SW en Vitest (virtual module de Vite PWA).
vi.mock('virtual:pwa-register', () => ({
  registerSW: () => undefined,
}))

describe('App', () => {
  it('renderiza el mapa de regiones', () => {
    render(<App />)
    expect(screen.getByText(/Explora sonidos de Colombia/i)).toBeInTheDocument()
  })
})

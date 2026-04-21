import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../../src/App.jsx'

vi.mock('workbox-window', () => ({
  Workbox: class {
    addEventListener() {}
    removeEventListener() {}
    register() {
      return Promise.resolve(undefined)
    }
    messageSkipWaiting() {}
  },
}))

describe('App', () => {
  it('renderiza el mapa de regiones', () => {
    render(<App />)
    expect(screen.getByText(/Sonidos de Colombia para explorar/i)).toBeInTheDocument()
  })
})

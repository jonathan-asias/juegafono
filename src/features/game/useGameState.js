import { useCallback, useState } from 'react'

/**
 * Estado local del juego (sin persistencia de audio).
 * Fase 5/8: conectar con Dexie si aplica.
 */
export function useGameState() {
  const [roundKey, setRoundKey] = useState(0)

  const reset = useCallback(() => {
    setRoundKey((k) => k + 1)
  }, [])

  return { roundKey, reset }
}

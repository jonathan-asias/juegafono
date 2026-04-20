import { useCallback, useEffect, useMemo, useState } from 'react'
import Dexie from 'dexie'

/**
 * Persistencia local (Dexie) — Fase 8.
 *
 * REGLAS ESTRICTAS DE PRIVACIDAD (no negociables):
 * 1. No se almacenan datos personales identificables
 * 2. Toda la data es anónima, local y nunca sale del dispositivo
 * 3. El usuario puede limpiar toda la data cerrando el navegador
 *    o desde configuración del dispositivo
 */
export const db = new Dexie('JuegafonoDB')

/**
 * Schema con versioning explícito (clave para migraciones futuras).
 *
 * regionProgress:
 * - slug (PK): string
 * - visitedAt: number (epoch ms)
 *
 * gameHistory:
 * - id (PK): string (regionSlug)
 * - firstPlayedAt: number (epoch ms)
 * - plays: number
 */
db.version(1).stores({
  regionProgress: 'slug, visitedAt',
  gameHistory: 'id, firstPlayedAt, plays',
})

// App settings (no PII): flags simples de UX (p. ej. primera vez).
db.version(2).stores({
  regionProgress: 'slug, visitedAt',
  gameHistory: 'id, firstPlayedAt, plays',
  appSettings: 'key',
})

/**
 * @param {string} key
 * @returns {Promise<any>}
 */
export async function getAppSetting(key) {
  try {
    const row = await db.table('appSettings').get(key)
    return row?.value
  } catch {
    return undefined
  }
}

/**
 * @param {string} key
 * @param {any} value
 * @returns {Promise<void>}
 */
export async function setAppSetting(key, value) {
  try {
    await db.table('appSettings').put({ key, value })
  } catch {
    // fail silently: no romper UX si IndexedDB falla
  }
}

/**
 * Hook: progreso mínimo por región (visitada o no).
 * Devuelve valores por defecto seguros cuando IndexedDB está vacío.
 *
 * @param {string} slug
 * @returns {{ visited: boolean, markVisited: () => Promise<void> }}
 */
export function useRegionProgress(slug) {
  const [visited, setVisited] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function run() {
      if (!slug) return
      try {
        const row = await db.table('regionProgress').get(slug)
        if (!cancelled) setVisited(Boolean(row?.visitedAt))
      } catch {
        if (!cancelled) setVisited(false)
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [slug])

  const markVisited = useCallback(async () => {
    if (!slug) return
    const visitedAt = Date.now()
    try {
      await db.table('regionProgress').put({ slug, visitedAt })
      setVisited(true)
    } catch {
      // Si IndexedDB falla (modo privado/restricciones), no romper UX.
      setVisited(true)
    }
  }, [slug])

  return useMemo(() => ({ visited, markVisited }), [visited, markVisited])
}

/**
 * Hook: historial mínimo del juego por región (solo para saber si es primera vez).
 * No expone estadísticas al usuario.
 *
 * @param {string} regionSlug
 * @returns {{ isFirstTime: boolean, markPlayed: () => Promise<void> }}
 */
export function useGameHistory(regionSlug) {
  const id = regionSlug
  const [plays, setPlays] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function run() {
      if (!id) return
      try {
        const row = await db.table('gameHistory').get(id)
        if (!cancelled) setPlays(typeof row?.plays === 'number' ? row.plays : 0)
      } catch {
        if (!cancelled) setPlays(0)
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [id])

  const markPlayed = useCallback(async () => {
    if (!id) return
    try {
      await db.transaction('rw', db.table('gameHistory'), async () => {
        const table = db.table('gameHistory')
        const existing = await table.get(id)
        if (!existing) {
          await table.put({ id, firstPlayedAt: Date.now(), plays: 1 })
          setPlays(1)
          return
        }
        const nextPlays = (existing.plays ?? 0) + 1
        await table.put({ ...existing, plays: nextPlays })
        setPlays(nextPlays)
      })
    } catch {
      // IndexedDB puede fallar; tratamos como si ya no fuera primera vez.
      setPlays((p) => Math.max(1, p + 1))
    }
  }, [id])

  const isFirstTime = plays === 0
  return useMemo(() => ({ isFirstTime, markPlayed }), [isFirstTime, markPlayed])
}

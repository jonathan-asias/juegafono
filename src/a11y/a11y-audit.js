import axe from 'axe-core'

let inFlight = false

/**
 * Ejecuta axe-core y reporta en consola (solo para desarrollo).
 * La idea es atrapar regresiones en tiempo real.
 *
 * @param {HTMLElement | Document} [root=document]
 */
export async function checkA11y(root = document) {
  if (!import.meta.env.DEV) return
  if (globalThis.__VITEST__) return
  if (inFlight) return
  inFlight = true

  try {
    const results = await axe.run(root, {
      // Mantener reglas por defecto; axe incluye contraste.
    })

    if (results.violations.length === 0) return

    // Salida amigable para devtools sin saturar.
    // eslint-disable-next-line no-console
    console.groupCollapsed(
      `[a11y] ${results.violations.length} violación(es) (axe-core)`,
    )
    for (const v of results.violations) {
      // eslint-disable-next-line no-console
      console.log(`${v.id}: ${v.help} (${v.impact ?? 'unknown'})`)
      for (const n of v.nodes) {
        // eslint-disable-next-line no-console
        console.log(' -', n.target?.join(', ') ?? n.target, n.failureSummary)
      }
    }
    // eslint-disable-next-line no-console
    console.groupEnd()
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[a11y] axe-core falló', e)
  } finally {
    inFlight = false
  }
}


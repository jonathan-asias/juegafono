/**
 * Cierra la pantalla de inicio (splash) si está visible; requiere interacción explícita en la app.
 * @param {import('@playwright/test').Page} page
 */
export async function dismissSplashIfVisible(page) {
  const splash = page.getByRole('dialog', { name: /^Juegáfono$/i })
  try {
    await splash.waitFor({ state: 'visible', timeout: 5000 })
  } catch {
    return
  }
  await splash.click()
  await splash.waitFor({ state: 'hidden', timeout: 5000 })
}

export function attachConsoleFailFast(page, { allow = [] } = {}) {
  const errors = []

  page.on('pageerror', (err) => {
    errors.push(String(err?.message ?? err))
  })

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return
    const text = msg.text()
    if (allow.some((rx) => rx.test(text))) return
    errors.push(text)
  })

  return {
    assertNoErrors() {
      if (errors.length > 0) {
        throw new Error(`Console/page errors:\n- ${errors.join('\n- ')}`)
      }
    },
  }
}


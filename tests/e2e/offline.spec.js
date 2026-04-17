import { test, expect } from '@playwright/test'
import { attachConsoleFailFast, dismissSplashIfVisible } from './utils.js'

test('offline: app shell carga, SW activo, Amazonía abre sin errores', async ({
  page,
  context,
}) => {
  const monitor = attachConsoleFailFast(page, {
    allow: [
      /Decoding audio data failed/i,
      /loaderror/i,
    ],
  })

  await page.goto('/')
  await dismissSplashIfVisible(page)

  await expect(page.getByRole('heading', { name: /Explora sonidos de Colombia/i })).toBeVisible()

  // Esperar SW ready (solo funciona en build/preview)
  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false
    const reg = await navigator.serviceWorker.ready
    return Boolean(reg?.active)
  })

  // Pasar a offline (después de tener SW)
  await context.setOffline(true)

  await page.getByRole('button', { name: /Explorar región Amazonía/i }).click()
  await expect(page.getByRole('heading', { name: /Amazonía/i })).toBeVisible()

  monitor.assertNoErrors()
})


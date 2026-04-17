import { test, expect } from '@playwright/test'
import { attachConsoleFailFast, dismissSplashIfVisible } from './utils.js'

test('game cycle: jugar -> revelar -> jugar otra vez sin errores', async ({ page }) => {
  const monitor = attachConsoleFailFast(page, {
    allow: [/Decoding audio data failed/i, /loaderror/i],
  })

  await page.goto('/')
  await dismissSplashIfVisible(page)
  await page.getByRole('button', { name: /Explorar región Amazonía/i }).click()

  // Ir a sección Juega
  await page.getByRole('heading', { name: /^Juega$/i }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('heading', { name: /¿Qué animal hace este sonido\?/i })).toBeVisible()

  // Seleccionar una opción (radio buttons)
  const options = page.getByRole('radio')
  await expect(options.first()).toBeVisible()
  await options.first().click()

  // Aparece botón reset
  const again = page.getByRole('button', { name: /Jugar otra vez/i })
  await expect(again).toBeVisible()
  await again.click()

  // Se oculta
  await expect(again).toHaveCount(0)

  monitor.assertNoErrors()
})


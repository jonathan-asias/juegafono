import { test, expect } from '@playwright/test'
import { dismissSplashIfVisible } from './utils.js'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

async function injectAxe(page) {
  // axe-core ya está en devDependencies; lo inyectamos como script en la página
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
}

async function runAxe(page, selector) {
  return await page.evaluate(async ({ selector }) => {
    // eslint-disable-next-line no-undef
    const res = await axe.run(selector ? document.querySelector(selector) : document, {
      resultTypes: ['violations'],
    })
    return res.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
    }))
  }, { selector })
}

test('axe: sin violaciones critical/serious en RegionMap/Detail/Juego', async ({ page }) => {
  await page.goto('/')
  await dismissSplashIfVisible(page)

  await injectAxe(page)

  const mapViolations = await runAxe(page, 'main')
  const badMap = mapViolations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  expect(badMap, `Violaciones (map): ${JSON.stringify(badMap, null, 2)}`).toHaveLength(0)

  await page.getByRole('button', { name: /Explorar región Amazonía/i }).click()
  await page.getByRole('heading', { name: /Amazonía/i }).waitFor()

  const detailViolations = await runAxe(page, 'main')
  const badDetail = detailViolations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  expect(badDetail, `Violaciones (detail): ${JSON.stringify(badDetail, null, 2)}`).toHaveLength(0)

  await page.getByRole('heading', { name: /^Juega$/i }).scrollIntoViewIfNeeded()
  const gameViolations = await runAxe(page, 'main')
  const badGame = gameViolations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  expect(badGame, `Violaciones (game): ${JSON.stringify(badGame, null, 2)}`).toHaveLength(0)
})


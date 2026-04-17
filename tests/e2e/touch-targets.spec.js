import { test, expect } from '@playwright/test'
import { dismissSplashIfVisible } from './utils.js'

test('touch targets: interactivos >= 48x48 px', async ({ page }) => {
  await page.goto('/')
  await dismissSplashIfVisible(page)

  const violations = await page.evaluate(() => {
    /** @type {{ tag: string, text: string, w: number, h: number }[]} */
    const bad = []
    const nodes = Array.from(
      document.querySelectorAll('a,button,input,select,textarea,[role="button"],[role="radio"]'),
    )

    for (const el of nodes) {
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      // Omitir elementos totalmente offscreen
      if (rect.bottom < 0 || rect.right < 0) continue

      const style = window.getComputedStyle(el)
      if (style.visibility === 'hidden' || style.display === 'none') continue
      // Skip link: por diseño es sr-only hasta focus (no aplica touch target cuando está oculto).
      if (el.classList?.contains('skip-link') && document.activeElement !== el) continue

      if (rect.width < 48 || rect.height < 48) {
        bad.push({
          tag: el.tagName.toLowerCase(),
          text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 80),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        })
      }
    }

    return bad
  })

  expect(violations, `Touch target violations:\n${JSON.stringify(violations, null, 2)}`).toHaveLength(0)
})


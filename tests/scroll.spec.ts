import { expect, test } from '@playwright/test'

test('anchor clicks, history and keyboard focus respect the fixed header', async ({ page }) => {
  await page.goto('/#about')
  const offset = (section: string) => page.locator(section).evaluate((element) =>
    Math.abs(element.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom)
  )
  await expect.poll(() => offset('#about')).toBeLessThan(2)
  const view = page.getByRole('link', { name: 'View projects' })
  await view.focus()
  await view.press('Enter')
  await expect(page.locator('#projects')).toBeFocused()
  await expect.poll(() => offset('#projects')).toBeLessThan(2)
  await expect(page.locator('#projects h2')).toBeInViewport()
  await page.goBack()
  await expect(page.locator('#about')).toBeFocused()
  await expect.poll(() => offset('#about')).toBeLessThan(2)
})

test('direct links defer the 3D scene and still support returning home', async ({ page }) => {
  await page.goto('/#contact', { waitUntil: 'networkidle' })
  await expect(page.locator('#contact')).toBeFocused()
  await expect(page.locator('#home canvas')).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect(page.locator('#home canvas')).toBeInViewport()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('touch and reduced motion use native scrolling, retaining smooth desktop navigation', async ({ page, isMobile }) => {
  await page.goto('/#experience', { waitUntil: 'networkidle' })
  const root = page.locator('html')
  if (isMobile) {
    await expect(root).not.toHaveClass(/\blenis\b/)
  } else {
    await expect(root).toHaveClass(/\blenis\b/)
    const canceled = await page.evaluate(() => {
      return [{ deltaY: 3.25 }, { deltaX: 25, deltaY: 1 }, { deltaY: -12, ctrlKey: true }]
        .map(options => !document.body.dispatchEvent(new WheelEvent('wheel', {
          ...options, bubbles: true, cancelable: true,
        })))
    })
    expect(canceled).toEqual([false, false, false])
  }

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).not.toHaveClass(/\blenis\b/)
  await expect(page.locator('.landscape')).toHaveCSS('transform', 'none')
  await expect(page.locator('#projects article').first()).toHaveCSS('opacity', '1')
  await page.getByRole('link', { name: 'Aditya Anant, home' }).click()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('every internal link resolves and below-fold images reserve space and load lazily', async ({ page }) => {
  await page.goto('/#projects')
  const invalid = await page.locator('a[href^="#"]').evaluateAll(links =>
    links.map(link => (link as HTMLAnchorElement).hash).filter(hash => !document.getElementById(hash.slice(1)))
  )
  expect(invalid).toEqual([])
  const media = page.locator('main img:not(.landscape)')
  await expect(media).toHaveCount(5)
  expect(await media.evaluateAll(images => images.every(img =>
    img.getAttribute('loading') === 'lazy' && img.getAttribute('decoding') === 'async' &&
    Number(img.getAttribute('width')) > 0 && Number(img.getAttribute('height')) > 0
  ))).toBe(true)
})

test('desktop discrete wheel momentum yields to the next native gesture', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Lenis is limited to fine pointers')
  await page.goto('/#experience', { waitUntil: 'networkidle' })
  await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  const start = await page.evaluate(() => {
    const y = window.scrollY
    const event = new WheelEvent('wheel', {
      deltaMode: WheelEvent.DOM_DELTA_LINE, deltaY: 10, bubbles: true, cancelable: true,
    })
    document.body.dispatchEvent(event)
    return { y, canceled: event.defaultPrevented }
  })
  expect(start.canceled).toBe(true)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start.y)
  const gesture = await page.evaluate(() => {
    const event = new WheelEvent('wheel', { deltaY: 1.5, bubbles: true, cancelable: true })
    document.body.dispatchEvent(event)
    return { canceled: event.defaultPrevented, smooth: document.documentElement.classList.contains('lenis-smooth') }
  })
  expect(gesture).toEqual({ canceled: false, smooth: false })
})

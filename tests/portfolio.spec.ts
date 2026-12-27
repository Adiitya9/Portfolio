import { expect, test } from '@playwright/test'

test('hero renders the landscape and uses WebGL2 when available', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Aditya Anant' })).toBeInViewport()
  await expect(page.getByText('Software Engineer', { exact: true })).toBeInViewport()
  await expect
    .poll(() => page.locator('#home img').evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.locator('#home canvas')).toBeInViewport()
  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
  await expect(page.locator('.hero-art span')).toBeVisible({ visible: !webgl })
  expect(errors).toEqual([])
})

test('navigation reaches projects and their feature lists expand', async ({ page, isMobile }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  const menu = nav.getByRole('button', { name: 'Open menu' })
  if (isMobile) await menu.tap()
  await nav.getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('#projects h2')).toBeInViewport()
  if (isMobile) await expect(menu).toHaveAttribute('aria-expanded', 'false')

  const projects = page.locator('#projects article')
  await expect(projects).toHaveCount(4)
  await expect(projects.getByRole('link', { name: 'Live demo' })).toHaveCount(2)
  await expect(projects.getByRole('link', { name: 'View code' })).toHaveCount(2)
  await expect(projects.getByRole('link', { name: 'GitHub profile' })).toHaveCount(2)
  const features = projects.first().getByText('Key features')
  const list = projects.first().getByRole('list')
  await features.click()
  await expect(list).toContainText('Mock interview sessions')
  await features.click()
  await expect(list).toBeHidden()
})

test('the resume download points to a PDF', async ({ page, request }) => {
  await page.goto('/#about')
  const link = page.getByRole('link', { name: 'Download resume' })
  await expect(link).toBeInViewport()
  await expect(link).toHaveAttribute('download', /\.pdf$/)
  const pdf = await request.get(await link.evaluate((a) => (a as HTMLAnchorElement).href))
  expect(pdf.ok()).toBeTruthy()
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-')
})

test('failed contact submissions preserve the message for retry', async ({ page }) => {
  const submissions: unknown[] = []
  await page.route('https://formsubmit.co/**', (route) => {
    submissions.push(route.request().postDataJSON())
    return route.fulfill({
      json: submissions.length === 1 ? { success: false, message: 'Please retry' } : { success: 'true' },
    })
  })
  await page.goto('/#contact')
  const form = page.getByRole('form', { name: 'Send a message' })
  const data = { name: 'QA', email: 'qa@example.com', message: 'Test submission' }
  for (const [name, value] of Object.entries(data)) await form.getByLabel(name).fill(value)
  const send = form.getByRole('button')
  await send.click()
  await expect(form.getByRole('alert')).toHaveText('Please retry')
  await expect(form.getByLabel('Message')).toHaveValue(data.message)
  await send.click()
  await expect(send).toHaveText('Message sent!')
  await expect(form.getByLabel('Message')).toHaveValue('')
  expect(submissions).toEqual([data, data])
})

test('static hero and responsive layout work without WebGL or motion', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (get, canvas, args) => (args[0] === 'webgl2' ? null : Reflect.apply(get, canvas, args)),
    })
  })
  await page.goto('/')
  await expect(page.locator('#home canvas')).toBeAttached()
  await expect(page.locator('.hero-art span')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of isMobile ? [320, 390, 768] : [1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.locator('h1')).toBeInViewport({ ratio: 1 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `width ${width}`,
    ).toBeLessThanOrEqual(width)
  }
  await page.getByRole('link', { name: 'Scroll to explore' }).click()
  await expect(page.locator('#about h2')).toBeInViewport()
  await expect(page.locator('.landscape')).toHaveCSS('transform', 'none')
})

test('all four project illustrations load and the graduation year is current', async ({ page }) => {
  await page.goto('/#about')
  await expect(page.locator('.facts')).toContainText('Graduated in 2026')
  const artwork = page.locator('.project-art')
  await expect(artwork).toHaveCount(4)
  for (const img of await artwork.all()) {
    await img.scrollIntoViewIfNeeded()
    await img.evaluate((el) => (el as HTMLImageElement).decode())
  }
})

test('the hero zooms through the ring and reverses on scroll', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('.preloader')).toBeHidden()
  const journey = () =>
    page
      .locator('.hero-art')
      .evaluate((art) => Number(getComputedStyle(art).getPropertyValue('--journey')))
  const scale = () =>
    page.locator('.landscape').evaluate((img) => new DOMMatrix(getComputedStyle(img).transform).a)
  await page.evaluate(() => window.scrollTo(0, innerHeight / 2))
  await expect.poll(journey).toBeGreaterThan(0.6)
  await expect.poll(scale).toBeGreaterThan(1.5)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(journey).toBe(0)
  await expect.poll(scale).toBe(1)
})

test('the hero frees its offscreen buffer and restores the original resolution', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.preloader')).toBeHidden()
  const canvas = page.locator('#home canvas')
  await expect(canvas).toBeAttached()
  const buffer = () => canvas.evaluate((element) => {
    const gl = (element as HTMLCanvasElement).getContext('webgl2')
    return gl && [gl.drawingBufferWidth, gl.drawingBufferHeight]
  })
  test.skip(!(await buffer()), 'WebGL2 unavailable')
  await expect(page.locator('.hero-art span')).toBeHidden()
  const original = await buffer()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect.poll(buffer).toEqual([1, 1])
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(buffer).toEqual(original)
  await expect(page.locator('.hero-art span')).toBeHidden()
})

test('preloader plays once per session, keeps shell inert until unmount, and respects reduced motion', async ({ page }) => {
  await page.goto('/')
  const preloader = page.locator('.preloader')
  const shell = page.locator('#root > div:has(main)')
  await expect(preloader).toBeVisible()
  await expect(shell).toHaveAttribute('inert', '')
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
  await expect(preloader).toHaveClass(/exiting/, { timeout: 2000 })
  await expect(shell).toHaveAttribute('inert', '')
  await expect(preloader).toHaveCount(0, { timeout: 2000 })
  await expect(shell).not.toHaveAttribute('inert')
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
  expect(await page.evaluate(() => sessionStorage.getItem('hasLoadedOnce'))).toBe('1')

  await page.reload()
  await expect(preloader).toHaveCount(0)
  await expect(shell).not.toHaveAttribute('inert')

  await page.evaluate(() => sessionStorage.clear())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(preloader).toHaveCount(0)
  await expect(shell).not.toHaveAttribute('inert')
})

test('contact form recovers if response body stalls until timeout', async ({ page }) => {
  await page.addInitScript(() => {
    const origSetTimeout = window.setTimeout.bind(window)
    // Shorten only the 15s form timeout so the test runs immediately.
    window.setTimeout = ((fn: TimerHandler, delay?: number, ...args: unknown[]) =>
      origSetTimeout(fn, delay === 15000 ? 120 : delay, ...args)) as typeof window.setTimeout
    const origFetch = window.fetch.bind(window)
    window.fetch = (input, init) => {
      if (String(input).includes('formsubmit.co')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            new Promise((_, reject) => {
              init?.signal?.addEventListener('abort', () =>
                reject(new DOMException('Aborted', 'AbortError')),
              )
            }),
        } as Response)
      }
      return origFetch(input, init)
    }
  })

  await page.goto('/#contact')
  const form = page.getByRole('form', { name: 'Send a message' })
  await form.getByLabel('Name').fill('QA')
  await form.getByLabel('Email').fill('qa@example.com')
  await form.getByLabel('Message').fill('Stalled body test')
  const send = form.getByRole('button')
  await send.click()
  await expect(form.getByRole('alert')).toContainText('timed out')
  await expect(send).toBeEnabled()
  await expect(send).toHaveText('Send message')
  await expect(form.getByLabel('Message')).toHaveValue('Stalled body test')
})

test('active navigation updates to Projects after layout changes and resize on mobile', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-only navigation regression check')
  await page.goto('/')
  await expect(page.locator('.preloader')).toBeHidden()
  // Expand a section above Projects and change viewport height to reproduce the layout-resize case.
  await page.locator('#experience summary').first().click()
  await page.setViewportSize({ width: 390, height: 740 })
  await page.locator('#projects h2').scrollIntoViewIfNeeded()
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.getByRole('button', { name: 'Open menu' }).tap()
  await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  )
})

test('opening #contact directly on a fresh session moves focus to #contact', async ({ page }) => {
  await page.goto('/#contact')
  await expect(page.locator('#contact h2')).toBeInViewport()
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('contact')
})

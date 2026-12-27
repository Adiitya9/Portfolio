import { expect, test } from '@playwright/test'

test('the menu closes on Escape after a tap, outside clicks and focus changes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The menu toggle is visible only on narrow screens')
  await page.goto('/#about')
  const toggle = page.locator('nav button')
  await toggle.tap()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toBeFocused()

  await toggle.tap()
  await page.touchscreen.tap(10, 700)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.tap()
  await page.getByRole('link', { name: 'Download resume' }).focus()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test('storage restrictions do not block navigation or disclosures', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError') },
    })
  })
  await page.goto('/')
  await expect(page.locator('.preloader')).toHaveCount(0)
  const summary = page.locator('#experience summary').first()
  await summary.focus()
  await summary.press('Enter')
  await expect(page.getByText('Co-lending', { exact: true })).toBeVisible()
  await summary.press('Space')
  await expect(page.getByText('Co-lending', { exact: true })).toBeHidden()
})

test('contact rejects invalid input and duplicates, preserving drafts through rate limits and malformed replies', async ({ page }) => {
  let attempts = 0
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route('https://formsubmit.co/**', async route => {
    attempts++
    if (attempts === 1) {
      await pending
      return route.fulfill({ status: 429 })
    }
    if (attempts === 2) return route.fulfill({ body: '<html>Unavailable</html>' })
    return route.fulfill({ json: { success: true } })
  })
  await page.goto('/#contact')
  const form = page.getByRole('form', { name: 'Send a message' })
  const send = form.getByRole('button')
  const message = form.getByLabel('Message')
  await form.getByLabel('Name').fill('QA')
  await form.getByLabel('Email').fill('invalid')
  await message.fill('Draft')
  await send.click()
  await expect(form.locator('input:invalid')).toHaveCount(1)
  await form.getByLabel('Email').fill('qa@example.com')
  await message.fill('   ')
  await send.click()
  await expect(form.getByRole('alert')).toContainText('valid text')
  await message.fill('Draft')
  await form.locator('[name="_honey"]').evaluate((el: HTMLInputElement) => { el.value = 'bot' })
  await send.click()
  expect(attempts).toBe(0)
  await form.locator('[name="_honey"]').evaluate((el: HTMLInputElement) => { el.value = '' })
  await send.click()
  await expect(send).toBeDisabled()
  await form.evaluate((el: HTMLFormElement) => el.requestSubmit())
  await expect.poll(() => attempts).toBe(1)
  release()
  await expect(form.getByRole('alert')).toContainText('Too many requests')
  await expect(message).toHaveValue('Draft')
  await send.click()
  await expect(form.getByRole('alert')).toContainText('could not be sent')
  await expect(message).toHaveValue('Draft')
  await send.click()
  await expect(send).toHaveText('Message sent!')
  await message.fill('Next message')
  await expect(send).toHaveText('Send message')
  expect(attempts).toBe(3)
})

test('failed artwork keeps project links usable and falls back to the original mountain', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route(/\/(dusk|wave|summit-hd)\.webp$/, route => route.abort())
  await page.goto('/#projects')
  const first = page.locator('#projects article').first()
  await first.scrollIntoViewIfNeeded()
  await expect(first.locator('img')).toHaveCount(0)
  await expect(first.getByRole('link', { name: 'Live demo' })).toBeVisible()
  const summit = page.locator('.interlude img')
  await summit.scrollIntoViewIfNeeded()
  await expect(summit).toHaveAttribute('src', /summit\.webp$/)
  await summit.evaluate((img: HTMLImageElement) => img.decode())
  await page.getByRole('link', { name: 'Aditya Anant, home' }).click()
  await expect(page.locator('h1')).toBeInViewport()
  await expect(page.locator('#home img')).toHaveCount(0)
  expect(errors).toEqual([])
})

import assert from 'node:assert/strict'
import { chromium, type Browser } from 'playwright'
import { key, order, closeDay, type Game } from '../game/cafe'
import { checkInventoryUpgrade } from './inventory-smoke'
import { mkdirSync } from 'node:fs'

async function checkStickerTouch(browser: Browser, url: string, game: Game) {
  const touch = await browser.newPage({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  touch.setDefaultTimeout(6000)
  const saved = { ...game, room: 'lounge', hats: [2, 3] }
  await touch.addInitScript(
    ([k, v]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, v)
    },
    [key, JSON.stringify(saved)],
  )
  await touch.goto(url, { waitUntil: 'networkidle' })
  const state = (): Promise<Game> => touch.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)
  // Tap the artwork itself so a regression in hit testing is visible even if a keyboard shortcut works.
  const tapArt = async (selector: string) => {
    const art = touch.locator(selector)
    await art.waitFor()
    const box = (await art.boundingBox())!
    await touch.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  }
  await tapArt('[aria-label="Remove sticker from Snowy"] .hat')
  assert.deepEqual(await state(), { ...saved, hats: [2, -1] })
  await touch.locator('.hearts').tap()
  await touch.getByRole('button', { name: /Sticker Book/ }).tap()
  await tapArt('.dress .hat')
  assert.deepEqual((await state()).hats, [-1, -1])
  const dialog = touch.locator('dialog')
  await dialog.getByRole('button', { name: 'Next cat' }).tap()
  await dialog.locator('.sticker').nth(3).tap()
  assert.deepEqual((await state()).hats, [-1, 3])
  await dialog.getByRole('button', { name: '中文' }).tap()
  await dialog.getByRole('button', { name: '取下贴纸', exact: true }).tap()
  await dialog.getByRole('button', { name: '上一只' }).tap()
  await dialog.locator('.sticker').nth(0).tap()
  await touch.reload({ waitUntil: 'networkidle' })
  assert.deepEqual(await state(), { ...saved, hats: [0, -1] })
  await touch.close()
}

async function check() {
  const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  mkdirSync('test-results', { recursive: true })
  const errors: string[] = []
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const btn = (name: string) => page.getByRole('button', { name, exact: true })
  const click = async (name: string) => btn(name).click()
  const state = (): Promise<Game> => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)
  const shot = async (name: string) => {
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({ path: 'test-results/' + name + '.png', fullPage: true })
  }
  const close = async () => page.locator('dialog .heading .circle').click()
  try {
    await page.addInitScript(() => {
      const audio = window.AudioContext
      const tracers = {
        notes: 0,
        voices: [] as string[],
        started: [] as string[],
        failed: [] as string[],
      }
      Object.assign(window, { tracers })
      const osc = audio.prototype.createOscillator
      audio.prototype.createOscillator = function () {
        tracers.notes++
        return osc.call(this)
      }
      if (window.speechSynthesis) {
        const speak = SpeechSynthesis.prototype.speak
        SpeechSynthesis.prototype.speak = function (u) {
          tracers.voices.push(u.lang)
          u.addEventListener('start', () => tracers.started.push(u.lang))
          u.addEventListener('error', (e) => tracers.failed.push(e.error))
          return speak.call(this, u)
        }
      }
    })
    await page.goto(process.env.URL ?? 'http://127.0.0.1:3150', {
      waitUntil: 'networkidle',
      timeout: 45000,
    })
    await page.waitForFunction((k) => !!localStorage.getItem(k), key)
    await shot('desktop')
    const sound = () => page.evaluate(() => Reflect.get(window, 'tracers'))
    const noChinese = async () =>
      assert.doesNotMatch(
        (await page.locator('body').innerText()).replaceAll('中文', ''),
        /\p{Script=Han}/u,
      )
    await noChinese()
    assert.equal(await page.locator('.host-name').innerText(), 'Xiao Zhi')
    await click('Read aloud')
    await page.waitForTimeout(600)
    await click('中文')
    await click('朗读')
    await page.waitForTimeout(600)
    assert.equal(await page.locator('.host-name').innerText(), '小之')
    const audio = await sound()
    console.log('Audio', audio)
    assert.ok(audio.notes > 5)
    assert.deepEqual(audio.voices, ['en-AU', 'zh-CN'])
    await page.reload({ waitUntil: 'networkidle' })
    await click('English')
    await click('Music off')
    await click('Music on')
    assert.equal((await state()).cats.length, 0)
    for (let i = 0; i < 3; i++) await click('Pat the cat sign')
    await close()
    await click('Cat Room')
    assert.equal(await page.locator('.kitten').count(), 0)
    await shot('empty')
    await noChinese()
    assert.equal((await state()).cash, 100)
    await click('Café')
    await click('Take order')
    await click('Lights off')
    await click('Open fridge')
    await close()
    await btn('Pick Paw Latte').dragTo(page.locator('.tray'))
    await click('Pick Berry Cake')
    await shot('kitchen')
    await click('Kitchen tray')
    await shot('serve')
    const beforeTill = (await sound()).voices
    await click('Give order to Peach')
    await shot('till')
    await click('No change')
    await page.locator('.payer.angry').waitFor()
    await click('Add coin 10')
    await click('Give change')
    await page.locator('.payer.honest').waitFor()
    assert.deepEqual((await sound()).voices, beforeTill)
    await click('Clear tray')
    await click('Add coin 5')
    await page.locator('dialog .language').click()
    await page.reload({ waitUntil: 'networkidle' })
    await page.locator('dialog .language').click()
    await click('Give change')
    assert.deepEqual((await sound()).voices, [])
    assert.equal((await state()).cash, 110)
    await shot('next-guest')
    await click('Skip the wait')
    assert.equal((await state()).clock, 630)
    await click('Settings')
    await page.locator('.narration').click()
    await close()
    const make = async () => {
      await click('Take order')
      for (const i of order(await state()).items) await page.locator('.dish').nth(i).click()
      await click('Take to guest')
    }
    const pay = async (extra = 0) => {
      const s = await state()
      for (let i = 0; i < s.payment!.paid - order(s).price + extra; i++) await click('Add coin 1')
      await page.locator('.cashier .primary').click()
      await page.locator('dialog').waitFor({ state: 'detached' })
    }
    await click('Garden')
    await click('Rent for today')
    await click('Berries')
    await click('Plant berries')
    await make()
    await click('Garden')
    await btn('Serve the tray').dragTo(page.locator('.visitor'))
    await pay(1)
    assert.equal((await state()).today.shortfall, 1)
    await click('Berries')
    await click('Pick berries')
    await click('Tap the cat fountain')
    await close()
    await shot('garden')
    await click('Café')
    await page.locator('.adopt-sign').click()
    await page.locator('.collection button').first().click()
    await shot('adoption')
    await click('Bring home')
    await click('Buy food')
    await page.locator('.foodshop .primary').click()
    await page.locator('.care .primary').click()
    assert.deepEqual((await state()).today.fed, [0])
    await shot('lounge')
    await click('Scoop litter')
    await click('Throw the yarn')
    await click('Explore the cat tree')
    await close()
    const decorated = await state()
    assert.equal(decorated.secrets.length, 4)
    assert.deepEqual(decorated.hats, [2])
    await click('Remove sticker from Mango')
    assert.deepEqual(await state(), { ...decorated, hats: [-1] })
    await page.locator('.hearts').click()
    await page.getByRole('button', { name: /Sticker Book/ }).click()
    await page.locator('.sticker').nth(2).click()
    await shot('sticker-book')
    await click('Remove sticker')
    assert.deepEqual((await state()).hats, [-1])
    await page.locator('.sticker').nth(2).click()
    await close()
    assert.deepEqual(await state(), decorated)
    await page.locator('.care .primary').click()
    for (let i = 1; i <= 3; i++) await click('Catch toy ' + i)
    await page.locator('.pet-actions button').nth(1).click()
    await shot('vet')
    await page.locator('.vet .primary').click()
    assert.equal((await state()).cats[0].vaccinated, true)
    await click('Café')
    await shot('pat')
    await page.locator('.pat-order').click()
    assert.equal((await state()).today.patIncome, 0)
    await btn('Gentle pat').waitFor()
    assert.ok((await btn('Gently pet Mango').boundingBox())!.height > 70)
    await shot('guest-visit')
    await click('Gently pet Mango')
    assert.equal((await state()).today.patIncome, 4)
    await make()
    await page.locator('.ticket .primary').click()
    await pay()
    await click('Close up')
    await shot('ledger')
    await noChinese()
    await click('Pay & close')
    await page.getByText('New cat unlocked!').waitFor()
    await close()
    const next = await state()
    assert.equal(next.level, 1)
    assert.equal(next.cats.length, 1)
    assert.ok(next.history[0].net >= 0)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload({ waitUntil: 'networkidle' })
    await shot('mobile')
    await make()
    await shot('mobile-serve')
    await page.locator('.visitor').click()
    await shot('mobile-till')
    await click('Add coin 1')
    await page.locator('.restart-till').click()
    await click('Keep playing')
    assert.deepEqual((await state()).payment?.coins, [1])
    await page.reload({ waitUntil: 'networkidle' })
    await page.locator('.restart-till').click()
    await shot('restart')
    await click('Restart today')
    assert.deepEqual(await state(), next)
    await make()
    await page.locator('.visitor').click()
    await pay()
    await btn('Take order').waitFor({ timeout: 9000 })
    assert.equal((await state()).clock, 630)
    await click('Cat Room')
    await shot('mobile-lounge')
    await click('中文')
    await shot('mobile-zh')
    await click('English')
    const day3 = closeDay(await state())
    await page.evaluate(
      ([k, v]) => localStorage.setItem(k, v),
      [key, JSON.stringify({ ...day3, room: 'lounge', cash: 55 })],
    )
    await page.reload({ waitUntil: 'networkidle' })
    await page.locator('.pet-actions button').nth(1).click()
    await page.locator('.vet .primary').click()
    await click('Give prescribed medicine')
    assert.equal((await state()).cats[0].health, 'rest')
    await click('Adopt & grow')
    await page.locator('.upgrade .primary').click()
    await click('Adopt & grow')
    await page.locator('.collection button').nth(1).click()
    await click('Bring home')
    await shot('expanded')
    assert.equal((await state()).cats.length, 2)
    await checkStickerTouch(browser, page.url(), await state())
    await click('Previous cat')
    await click('Ledger')
    await close()
    await click('Shop')
    await page.locator('.product').nth(1).click()
    assert.equal((await state()).today.bought, 3)
    await click('Close up')
    await click('Feed, pay & close')
    await close()
    assert.equal((await state()).day, 4)
    assert.equal((await state()).cats[0].health, 'well')
    await click('Settings')
    await click('Erase progress and start over')
    await click('Keep playing')
    assert.equal((await state()).day, 4)
    await click('中文')
    await click('重新开始')
    await click('从第一天重新开始')
    await click('确认清除')
    await page.reload({ waitUntil: 'networkidle' })
    await click('English')
    assert.equal((await state()).cats.length, 0)
    assert.equal((await state()).cash, 100)
    const empty = await state()
    await page.evaluate(
      ([k, v]) => localStorage.setItem(k, v),
      [
        key,
        JSON.stringify({
          ...empty,
          cash: 0,
          stock: 0,
          clock: 1005,
          today: { ...empty.today, served: 9 },
        }),
      ],
    )
    await page.reload({ waitUntil: 'networkidle' })
    await click('Take order')
    await click('Buy supplies')
    await page.locator('.product').nth(1).click()
    for (const i of order(await state()).items) await page.locator('.dish').nth(i).click()
    await click('Take to guest')
    await page.locator('.visitor').click()
    await pay()
    assert.equal((await state()).clock, 1020)
    await click('Review bills')
    await click('Pay & close')
    await close()
    await btn('Take order').waitFor()
    assert.equal((await state()).day, 2)
    await checkInventoryUpgrade(browser, page.url())
    assert.deepEqual(errors, [])
    console.log(
      'PASS: desktop + mobile, media, shop, four rooms, four secrets, complete day, saved progress',
    )
  } catch (e) {
    console.log('Page errors', errors)
    await page.screenshot({ path: 'test-results/error.png', fullPage: true })
    throw e
  } finally {
    await browser.close()
  }
}
check().catch((e) => {
  console.error(e)
  process.exitCode = 1
})

import assert from 'node:assert/strict'
import type { Browser } from 'playwright'
import { key, order, serviceTime, type Game } from '../game/cafe'
import legacy from './fixtures/cafe-v1.1-kitchen.json'

export async function checkInventoryUpgrade(browser: Browser, url: string) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(10000)
  try {
    await page.addInitScript(
      ([k, v]) => {
        if (!localStorage.getItem(k)) localStorage.setItem(k, v)
      },
      [key, JSON.stringify(legacy)],
    )
    await page.goto(url, { waitUntil: 'networkidle' })
    const state = (): Promise<Game> => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)
    const btn = (name: string) => page.getByRole('button', { name, exact: true })
    const dialog = page.locator('dialog')
    const refresh = () => page.reload({ waitUntil: 'networkidle' })
    assert.deepEqual((await state()).tray, legacy.tray)
    assert.equal((await state()).pantry, null)
    await refresh()
    for (const i of order(await state()).items.slice(1)) await page.locator('.dish').nth(i).tap()
    await btn('Take to guest').tap()
    await page.locator('.visitor').tap()
    await btn('Add coin 1').tap()
    await refresh()
    assert.deepEqual((await state()).payment?.coins, [1])
    await btn('Add coin 1').tap()
    await btn('Give change').tap()
    await btn('Review bills').tap()
    await btn('Feed, pay & close').tap()
    await dialog.getByRole('spinbutton', { name: 'Daily budget' }).fill('3')
    await btn('Set budget').tap()
    await dialog.getByRole('button', { name: 'Close', exact: true }).tap()
    assert.equal((await state()).pantry?.openingBudget, 3)
    assert.equal((await state()).stock, 1)
    await btn('Take order').tap()
    const cooking = await state()
    const items = order(cooking).items
    await page.locator('.dish').nth(items[0]).tap()
    await btn('Buy supplies').tap()
    await dialog.getByRole('button', { name: /Fill this order/ }).tap()
    await dialog.getByRole('button', { name: /Confirm purchase/ }).tap()
    const paid = await state()
    assert.ok(paid.today.supplies > 0)
    await page.screenshot({ path: 'test-results/ingredient-shop.png', fullPage: true })
    await dialog.getByRole('button', { name: 'Back to kitchen' }).tap()
    await refresh()
    assert.deepEqual((await state()).pantry, paid.pantry)
    assert.deepEqual((await state()).tray, [items[0]])
    for (const i of items.slice(1)) await page.locator('.dish').nth(i).tap()
    await btn('Make & take to guest').tap()
    const ready = await state()
    assert.equal(ready.stock, 0)
    assert.equal(ready.clock, cooking.clock + serviceTime(cooking))
    assert.equal(ready.today.cookMinutes, serviceTime(cooking))
    await refresh()
    assert.deepEqual((await state()).pantry, ready.pantry)
    await btn('Ledger').tap()
    assert.match(await dialog.innerText(), /Actually spent/)
    await dialog.getByRole('button', { name: 'Close', exact: true }).tap()
    await btn('Restart').tap()
    await btn('Restart today').tap()
    assert.equal((await state()).stock, 1)
    assert.equal((await state()).today.supplies, 0)
    assert.equal((await state()).pantry?.openingBudget, null)
    assert.equal((await state()).cats[0].id, legacy.cats[0].id)
    assert.deepEqual(errors, [])
    console.log(
      'PASS: v1.1 kitchen and till refresh, overnight migration, shopping, budget and morning restart',
    )
  } finally {
    await page.close()
  }
}

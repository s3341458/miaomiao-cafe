import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { key, menu, order, quiz, time, type Game } from '../game/cafe'
import { mkdirSync } from 'node:fs'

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
  const close = async () => page.locator('dialog .heading button').click()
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
    await click('中文朗读')
    await page.waitForTimeout(520)
    await click('Read in English')
    await page.waitForTimeout(650)
    const audio = await page.evaluate(() => Reflect.get(window, 'tracers'))
    console.log('Audio', audio)
    assert.ok(audio.notes > 5)
    assert.deepEqual(audio.voices, ['zh-CN', 'en-AU'])
    await click('关闭音乐')
    await click('开启音乐')
    await click('游戏设置')
    await page.locator('.voice-options').getByText('关闭').click()
    await close()
    for (let i = 0; i < 3; i++) await click('摸摸墙上的猫脸')
    await page.getByText('发现隐藏贴纸！').waitFor()
    await close()
    await click('摸摸橘子')
    assert.equal((await state()).bond[0], 1)
    await click('猫咪乐园')
    await shot('lounge')
    await click('喂食橘子')
    assert.deepEqual((await state()).today.fed, [0])
    await click('扔毛线球')
    await click('看看桥上的小猫')
    await close()
    await page.locator('.care .primary').click()
    for (let i = 1; i <= 3; i++) await click('抓住玩具 ' + i)
    assert.equal((await state()).today.tips, 3)
    await click('花园露台')
    await click('租用一天')
    await click('草莓园')
    await click('种下草莓')
    await click('咖啡大厅')
    for (let i = 0; i < 3; i++) {
      const s = await state(),
        o = order(s)
      assert.equal(s.today.served, i)
      if (i === 0) await click('客人小桃')
      else await click('接待客人')
      if (i === 0) {
        await click('关灯')
        await click('打开冰箱')
        await close()
        await click('开灯')
        await click('选择牛角面包')
        assert.deepEqual((await state()).tray, [])
        await shot('kitchen')
        await btn('选择猫爪拿铁').dragTo(page.locator('.tray'), { steps: 10 })
        assert.deepEqual((await state()).tray, [0])
      }
      for (const n of o.items.slice(i === 0 ? 1 : 0)) await click('选择' + menu[n].name)
      await click('开始制作')
      const q = quiz(s)
      if (i === 0) {
        await page
          .locator('.choices')
          .getByText(String(q.answer + 1), { exact: true })
          .click()
        await page.getByText(/再想想/).waitFor()
        assert.equal((await state()).stock, s.stock)
      }
      if (i === 1) await shot('clock')
      await page
        .locator('.choices')
        .getByText(q.kind === 'clock' ? time(q.answer) : String(q.answer), { exact: true })
        .click()
      if (i === 0) {
        await page.reload({ waitUntil: 'networkidle' })
        assert.equal((await state()).phase, 'ready')
        await page.locator('.meal').dragTo(page.locator('.visitor'), { steps: 12 })
        await click('花园露台')
        await click('草莓园')
        await click('采摘草莓')
        await click('摸摸猫咪喷泉')
        await close()
        assert.equal((await state()).secrets.length, 4)
        await shot('garden')
      } else {
        if (i === 1) await click('花园露台')
        await page.locator('.ticket .primary').click()
      }
    }
    await click('打烊')
    await shot('ledger')
    await click('结账打烊')
    await page.getByText('新伙伴来啦！').waitFor()
    assert.equal((await state()).level, 1)
    await close()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal((await state()).bond.length, 2)
    await shot('mobile')
    await click('进货商店')
    await page.getByText('6 份，省 1 枚').click()
    await click('接待客人')
    for (const n of order(await state()).items) await click('选择' + menu[n].name)
    await click('开始制作')
    await shot('mobile-quiz')
    await close()
    await click('猫咪乐园')
    await shot('mobile-lounge')
    await click('上一只')
    await click('经营账本')
    await close()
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

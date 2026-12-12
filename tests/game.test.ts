import test from 'node:test'
import assert from 'node:assert/strict'
import {
  accounts,
  adopt,
  extraGuests,
  takeOrder,
  awaitingGuest,
  waitForGuest,
  morningFor,
  purchaseIngredients,
  available,
  berries,
  buy,
  buyFood,
  capacity,
  care,
  closeDay,
  CLOSE,
  cook,
  eventTip,
  expand,
  feed,
  hasGuest,
  levels,
  order,
  passed,
  patVisit,
  pets,
  playTip,
  reserve,
  restore,
  scoop,
  serve,
  settle,
  start,
  vetVisit,
  yieldSize,
  type Game,
} from '../game/cafe'
import { discover, flip, secrets } from '../game/discovery'
import { readPreferences } from '../game/sound'

function register(s: Game, garden = false): Game {
  s = waitForGuest(s)
  assert.ok(hasGuest(s))
  const ready = cook({ ...takeOrder(s), tray: order(s).items })
  assert.equal(ready.phase, 'ready')
  const till = serve({ ...ready, room: garden ? 'garden' : 'cafe' })
  assert.ok(till.payment)
  return till
}
function pay(s: Game, extra = 0) {
  const p = s.payment!
  return settle({ ...s, payment: { ...p, coins: Array(p.paid - order(s).price + extra).fill(1) } })
}
const sale = (s: Game, garden = false) => pay(register(s, garden))

test('new and untouched old cafés start empty, existing progress and explicit language survive', () => {
  const s = start()
  assert.deepEqual([s.cash, s.cats.length, s.stock, extraGuests(s)], [100, 0, 6, 0])
  assert.equal(adopt(s, 0).cash, 90)
  const old = { ...s, cats: undefined, bond: [0], hats: [-1], cash: 60 }
  assert.deepEqual(restore(JSON.stringify(old)), s)
  const played = restore(JSON.stringify({ ...old, day: 2, cash: 41, bond: [1, 2], hats: [-1, 2] }))
  assert.equal(played.cash, 41)
  assert.deepEqual(
    played.cats.map((c) => c.id),
    [0, 1],
  )
  assert.equal(restore('bad json').cash, 100)
  assert.equal(readPreferences(null).language, 'en')
  assert.equal(readPreferences('{"voice":"zh"}').language, 'en')
  assert.equal(readPreferences('{"language":"zh"}').language, 'zh')
})
test('checkout keeps the order open, allows corrections and records any extra coins taken', () => {
  const p = register(start())
  assert.deepEqual([order(p).price, p.payment!.paid], [10, 15])
  assert.equal(closeDay(p), p)
  const angry = settle(p)
  assert.equal(angry.payment?.reaction, 'angry')
  assert.equal(angry.cash, 100)
  assert.deepEqual(restore(JSON.stringify(angry)), angry)
  assert.equal(pay(angry).cash, 110)
  const honest = pay(p, 2)
  assert.equal(honest.payment?.reaction, 'honest')
  const first = pay(honest)
  assert.equal(first.cash, 111)
  assert.equal(settle(first), first)
  const next = register(first),
    short = pay(next, 2)
  assert.equal(short.today.shortfall, 2)
  assert.equal(short.today.served, 2)
  assert.equal(accounts(short).net, accounts(pay(next)).net - 2)
  assert.equal(short.cash, pay(next).cash - 2)
})
test('daily food, guest visits, litter, vaccines, vet visit, prescription and recovery', () => {
  let s = adopt(sale(sale(start())), 0)
  assert.equal(feed(s, 0), s)
  assert.equal(accounts(s).food, 1)
  const net = accounts(s).net
  s = feed(buyFood(s, 1), 0)
  assert.equal(feed(s, 0), s)
  assert.equal(accounts(s).food, 0)
  assert.equal(accounts(s).net, net)
  assert.equal(extraGuests(s), 2)
  s = vetVisit(s, 0)
  assert.equal(s.today.vet, 2)
  assert.equal(vetVisit(s, 0), s)
  s = { ...waitForGuest(s), room: 'cafe', litter: 3 }
  assert.equal(patVisit(s, 0), s)
  s = patVisit(scoop(s), 0)
  assert.equal(patVisit(s, 0), s)
  assert.equal(s.today.patIncome, 4)
  const d2 = closeDay(s)
  assert.equal(extraGuests(d2), 0)
  assert.equal(accounts(d2).food, 1)
  const d3 = closeDay(sale(d2))
  assert.equal(d3.cats[0].health, 'sick')
  assert.equal(patVisit(d3, 0), d3)
  const rx = vetVisit(d3, 0)
  assert.equal(rx.cats[0].health, 'medicine')
  const rest = vetVisit(rx, 0)
  assert.equal(rest.today.vet, 3)
  assert.equal(rest.cats[0].health, 'rest')
  assert.equal(closeDay(rest).cats[0].health, 'well')
})
test('expansion is paid, unique adoptions are gated by progress and capacity', () => {
  let s: Game = { ...start(), cash: 500 }
  assert.equal(adopt(s, 1), s)
  s = adopt(s, 0)
  assert.equal(adopt(s, 0), s)
  s.level = levels.length
  assert.equal(available(s), pets.length)
  assert.equal(adopt(s, 1), s)
  for (const id of [2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
    if (s.cats.length === capacity[s.extension]) s = expand(s)
    s = adopt(s, id)
  }
  assert.equal(s.cats.length, pets.length)
  assert.equal(s.extension, 3)
  assert.equal(accounts(s).rent, 8)
  assert.equal(s.cash, 500 - s.today.adoptions - s.today.building)
  assert.deepEqual(restore(JSON.stringify(s)), s)
})
test('a loss blocks advancement, debt rolls over without being expensed twice and can be paid off', () => {
  const loss = closeDay({ ...start(), cash: 0 })
  assert.equal(loss.debt, 7)
  assert.equal(accounts(loss).net, -7)
  const safe = closeDay(sale(sale(loss)))
  assert.equal(safe.debt, 0)
  assert.equal(safe.cash, safe.history[0].net - 7)
  const credit = buy({ ...start(), cash: 0, stock: 0 }, 'small')
  assert.equal(credit.debt, 3)
  assert.equal(accounts(credit).closing, -10)
  assert.equal(accounts(credit).net, -10)
  const full = adopt(sale(sale(sale(start()))), 0)
  assert.ok(passed(full))
  assert.ok(!passed(buyFood(full, 20)))
})
test('all levels can be earned with real orders starting at zero, including sick days and additional cats', () => {
  let s = { ...start(), cash: 0 }
  for (let day = 1; day <= 25 && s.level < levels.length; day++) {
    const opening = s.cash - s.debt
    const goal = levels[s.level]
    if (goal.patio || goal.harvest) s = berries(buy(s, 'garden'))
    if (s.cats.length < 4 && s.cash >= 30 && s.cats.length < available(s)) {
      if (s.cats.length === capacity[s.extension]) s = expand(s)
      s = adopt(s, s.cats.length)
    }
    for (let i = 0; i < s.cats.length; i++) {
      if (s.cats[i].health === 'sick') s = vetVisit(vetVisit(s, i), i)
      s = feed(buyFood({ ...s, room: 'lounge' }, 1), i)
      s = care(scoop(s), i, true)
    }
    while (s.clock < CLOSE) {
      s = waitForGuest(s)
      if (s.pantry) s = purchaseIngredients(takeOrder(s), { kind: 'order' })
      else if (s.stock < order(s).items.length) s = buy(s, 'large')
      s = sale(s, s.garden)
      if (!s.cats.length) s = feed(buyFood(adopt(s, 0), 1), 0)
      if (s.garden) s = berries({ ...s, room: 'garden' })
    }
    const a = accounts(s)
    assert.equal(opening + a.net, a.closing)
    assert.ok(s.clock <= CLOSE)
    const next = closeDay(s)
    assert.equal(next.debt, 0)
    assert.equal(next.cats.length, s.cats.length)
    assert.equal(next.level, s.level + Number(passed(s)))
    s = next
  }
  assert.equal(s.level, levels.length)
  assert.equal(s.history.length, 7)
})
test('wrong recipes, late orders, repeat play and repeat petting cannot duplicate rewards', () => {
  const s: Game = { ...start(), phase: 'cooking', tray: [1, 1] }
  assert.equal(cook(s), s)
  const late = { ...s, tray: order(s).items, clock: CLOSE }
  assert.equal(cook(late), late)
  let cat = feed(buyFood(adopt(sale(start()), 0), 1), 0)
  cat = care(care(cat, 0, false), 0, true)
  assert.equal(care(cat, 0, true), cat)
  assert.equal(care(cat, 0, false), cat)
})
test('lighting aggregates on a three hour meter and visits earn a loyalty bonus', () => {
  const s = start()
  const a = sale(sale(s))
  const b = sale(sale(flip(flip(s, 'cafe'), 'kitchen')))
  assert.equal(accounts(a).power, accounts(b).power + 1)
  assert.equal(a.today.tips, 1)
  const returning = sale({ ...s, visits: a.visits })
  assert.equal(returning.today.tips, 2)
})
test('garden crops ripen once after an hour, equipment persists, stickers survive closing', () => {
  let s = buy(adopt({ ...start(), cash: 70 }, 0), 'garden')
  assert.equal(accounts(s).due, 13)
  s = berries(s)
  assert.equal(berries(s), s)
  s = sale(s, true)
  s = berries(s)
  assert.equal(s.stock, 7)
  assert.equal(berries(s), s)
  s = buy(s, 'oven')
  assert.equal(buy(s, 'oven'), s)
  for (const [i, egg] of secrets.entries()) {
    s = discover({ ...s, room: egg.room }, i, 0)
    assert.equal(discover(s, i, 0), s)
  }
  const next = closeDay(s)
  assert.deepEqual(next.secrets, [0, 1, 2, 3])
  assert.equal(next.hats[0], 3)
  assert.equal(next.oven, true)
})

test('daily events reward the selected activities', () => {
  const s: Game = { ...start(), day: 2, ticket: 1 }
  assert.equal(eventTip(s), 2)
  assert.equal(playTip({ ...s, day: 3 }, 0), 5)
  assert.equal(yieldSize({ ...s, day: 4 }), 6)
})

test('tomorrow’s reserve counts base bills and only the bowls still needed', () => {
  const s = adopt(sale(sale(start())), 0)
  assert.equal(reserve(s), 8)
  assert.equal(reserve(buyFood(s, 1)), 8)
  const stocked = buyFood(s, 2)
  assert.equal(reserve(stocked), 7)
  assert.equal(reserve(stocked), accounts(closeDay(stocked)).due)
})

test('guests keep arriving in timed waves without cats or cash until the last checkout', () => {
  let s: Game = { ...start(), cash: 0, stock: 0 }
  const gaps: number[] = []
  while (s.clock < CLOSE) {
    if (awaitingGuest(s)) {
      assert.equal(hasGuest(s), false)
      assert.equal(takeOrder(s), s)
      gaps.push(s.nextArrival - s.clock)
      s = waitForGuest(s)
    }
    assert.ok(hasGuest(s))
    if (s.stock < order(s).items.length) s = buy(s, 'small')
    s = sale(s)
  }
  assert.deepEqual(gaps.slice(0, 3), [30, 15, 45])
  assert.ok(s.today.served > 4)
  assert.equal(s.clock, CLOSE)
  assert.equal(hasGuest(s), false)
  assert.equal(takeOrder(s), s)
  const last = register({ ...start(), clock: CLOSE - 15 })
  assert.equal(last.clock, CLOSE)
  assert.equal(hasGuest(last), true)
  assert.equal(hasGuest(pay(last)), false)
  assert.equal(hasGuest(closeDay(s)), true)
})
test('companions are counted and feeding during preparation cannot change an accepted order', () => {
  const cat = buyFood(adopt(start(), 0), 1)
  const accepted = takeOrder(cat)
  const lateFeed = feed({ ...accepted, room: 'lounge' }, 0)
  assert.deepEqual(order(lateFeed), order(accepted))
  const pair = feed(cat, 0)
  assert.equal(order(pair).withFriend, true)
  assert.equal(order(pair).items.length, 3)
  const first = sale(pair)
  assert.equal(first.today.friends, 1)
  assert.equal(order(sale(first)).withFriend, false)
})
test('morning checkpoints survive refresh, old games keep their progress and capital is not profit', () => {
  const first = start()
  assert.equal(accounts(first).income, 0)
  assert.equal(accounts(first).net, -7)
  const opening = closeDay(sale(adopt(first, 0)))
  const current = sale(opening)
  const raw = JSON.stringify({ ...current, morning: opening })
  assert.deepEqual(restore(raw), current)
  assert.deepEqual(morningFor(raw, current), opening)
  assert.equal(morningFor(JSON.stringify(current), current), null)
  const old = { ...first, cash: 0, withFriend: undefined }
  assert.equal(restore(JSON.stringify(old)).cash, 100)
  assert.equal(restore(JSON.stringify({ ...old, stock: 0 })).cash, 0)
})

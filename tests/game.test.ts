import test from 'node:test'
import assert from 'node:assert/strict'
import {
  accounts,
  berries,
  buy,
  care,
  closeDay,
  CLOSE,
  cook,
  deliver,
  levels,
  menu,
  order,
  passed,
  pets,
  quiz,
  restore,
  serviceTime,
  start,
  tasks,
  type Game,
} from '../game/cafe'
import { discover, flip, secrets } from '../game/discovery'

function serve(s: Game, patio = false) {
  const before = s.cash,
    items = order(s).items
  const prepared = cook({ ...s, phase: 'cooking', tray: items, room: 'kitchen' })
  assert.equal(prepared.clock, s.clock + serviceTime(s))
  assert.equal(prepared.stock, s.stock - items.length)
  assert.equal(prepared.cash, before)
  const after = deliver({ ...prepared, room: patio ? 'garden' : 'cafe' })
  assert.equal(after.today.served, s.today.served + 1)
  assert.equal(deliver(after), after, 'second click cannot double collect')
  return after
}
test('all levels are achievable without a loan, upgrade, or perfect tips', () => {
  let s = start()
  assert.equal(levels.length + 1, pets.length)
  for (const [i, level] of levels.entries()) {
    const opening = s.cash
    assert.equal(s.level, i)
    assert.equal(s.bond.length, i + 1)
    assert.equal(accounts(s).food, i + 1)
    assert.equal(passed(s), false)
    if (level.buy) s = buy(s, 'small')
    if (level.patio || level.harvest) s = buy(s, 'garden')
    if (level.harvest) s = berries(s)
    for (let j = 0; j < (level.visits ?? 0); j++) s = care({ ...s, room: 'lounge' }, j, true)
    for (let j = 0; j < level.count || !passed(s); j++) {
      assert.ok(j < 9, JSON.stringify(tasks(s)))
      if (s.stock < order(s).items.length) s = buy(s, 'large')
      s = serve(s, !!level.patio)
      if (level.harvest) s = berries({ ...s, room: 'garden' })
    }
    assert.ok(s.clock <= CLOSE)
    assert.ok(passed(s))
    const a = accounts(s)
    assert.equal(a.closing, opening + a.net)
    assert.ok(a.closing >= 10)
    assert.deepEqual(restore(JSON.stringify(s)), s)
    s = closeDay(s)
    assert.equal(s.cash, a.closing)
    assert.equal(s.garden, false)
    assert.equal(s.history[0].net, a.net)
  }
  assert.equal(s.bond.length, pets.length)
  assert.equal(closeDay({ ...s, today: { ...s.today, served: 10 } }).level, levels.length)
})
test('wrong recipes, late orders, repeat play and repeat petting cannot duplicate rewards', () => {
  let s = start()
  const early = { ...s, phase: 'cooking' as const, tray: [0, 0] }
  assert.equal(cook(early), early)
  const late = { ...early, clock: CLOSE - 15, tray: order(s).items }
  assert.equal(cook(late), late)
  s = care({ ...s, room: 'lounge' }, 0, true)
  assert.equal(care(s, 0, true), s)
  s = care(s, 0, false)
  assert.equal(care(s, 0, false), s)
  assert.equal(s.bond[0], 2)
  assert.equal(closeDay(s).level, 0)
  assert.equal(closeDay({ ...s, cash: 0 }).cash, 10)
  assert.deepEqual(restore('{'), start())
  assert.deepEqual(restore('{"day":1}'), start())
})
test('all lessons use small integer answers, exactly one correct choice and both languages', () => {
  const kinds = new Set()
  for (let day = 1; day <= 25; day++)
    for (let served = 0; served < 16; served++)
      for (const ticket of [0, 1]) {
        const s = start()
        s.day = day
        s.level = Math.min(day - 1, 11)
        s.today.served = served
        s.ticket = ticket
        const q = quiz(s)
        kinds.add(q.kind)
        assert.equal(new Set(q.choices).size, 3)
        assert.ok(q.choices.includes(q.answer))
        assert.ok(q.answer >= 0 && q.answer <= (q.kind === 'clock' ? CLOSE : 20))
        assert.ok(q.question.every(Boolean))
        if (q.kind === 'change') assert.equal(q.answer + order(s).price, 20)
        if (q.kind === 'total')
          assert.equal(
            q.answer,
            order(s).items.reduce((sum, i) => sum + menu[i].price, 0),
          )
      }
  assert.equal(kinds.size, 3)
})
test('lighting aggregates on a three hour meter and visits earn a loyalty bonus', () => {
  const s = start()
  const a = serve(serve(s))
  const b = serve(serve(flip(flip(s, 'cafe'), 'kitchen')))
  assert.equal(accounts(a).power, accounts(b).power + 1)
  assert.equal(a.today.tips, 1)
  const returning = serve({ ...s, visits: a.visits })
  assert.equal(returning.today.tips, 2)
})
test('garden crops ripen once after an hour, equipment persists, stickers survive closing', () => {
  let s = buy(start(), 'garden')
  assert.equal(accounts(s).due, 13)
  s = berries(s)
  assert.equal(berries(s), s)
  s = serve(s, true)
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

test('daily events reward the selected activity and food is billed only once', async () => {
  const { eventTip, feed, playTip, yieldSize } = await import('../game/cafe')
  const s: Game = { ...start(), room: 'lounge', day: 2, ticket: 1 }
  const fed = feed(s, 0)
  assert.equal(accounts(fed).food, accounts(s).food)
  assert.equal(feed(fed, 0), fed)
  assert.equal(fed.bond[0], 1)
  assert.equal(eventTip(s), 2)
  assert.equal(playTip({ ...s, day: 3 }, 0), 5)
  assert.equal(yieldSize({ ...s, day: 4 }), 6)
})

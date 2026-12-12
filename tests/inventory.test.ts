import assert from 'node:assert/strict'
import test from 'node:test'
import legacy from './fixtures/cafe-v1.1-kitchen.json'
import {
  accounts,
  berries,
  buy,
  CLOSE,
  closeDay,
  cook,
  ingredientNeeds,
  menu,
  morningFor,
  order,
  purchaseIngredients,
  restore,
  serve,
  serviceTime,
  setBudget,
  settle,
  start,
  takeOrder,
  type Game,
} from '../game/cafe'
import { emptyShelves, recipes } from '../game/ingredients'

const opening = () => closeDay({ ...start(), level: 5, day: 7, stock: 0 })
const topUp = (s: Game) => purchaseIngredients(s, { kind: 'order' })

test('v1.1 saves keep the morning, tray, old final order and partially counted change until the next day', () => {
  const raw = JSON.stringify(legacy)
  const s = restore(raw)
  assert.equal(s.pantry, null)
  assert.deepEqual(s.tray, legacy.tray)
  assert.equal(morningFor(raw, s)?.cash, 42)
  assert.equal(morningFor(raw, s)?.pantry, null)
  assert.deepEqual(order(s).items, [0, 2, 0])
  assert.equal(serviceTime(s), 15)
  const ready = cook({ ...s, tray: order(s).items })
  const till = serve(ready)
  assert.equal(till.stock, 1)
  const oldTill = JSON.parse(
    JSON.stringify({ ...till, payment: { ...till.payment, coins: [1] }, morning: legacy.morning }),
  )
  delete oldTill.pantry
  delete oldTill.today.cookMinutes
  const reloaded = restore(JSON.stringify(oldTill))
  assert.equal(order(reloaded).price, 13)
  assert.deepEqual(reloaded.payment?.coins, [1])
  const paid = settle({ ...reloaded, payment: { ...reloaded.payment!, coins: [2] } })
  const next = closeDay(paid)
  assert.equal(next.clock, 540)
  assert.equal(next.cash, accounts(paid).closing)
  assert.equal(next.stock, 1)
  assert.deepEqual(next.pantry?.shelves, emptyShelves())
  assert.deepEqual(next.hats, legacy.hats)
  assert.deepEqual(next.bond, legacy.bond)
  assert.deepEqual(
    next.cats.map((c) => c.id),
    legacy.cats.map((c) => c.id),
  )
  assert.deepEqual(restore(JSON.stringify(next)), next)
})

test('meal kits cover whole dishes in order, with exact credit, atomic cooking and persistent shelves', () => {
  const day = { ...opening(), cash: 0, stock: 1 }
  const s = takeOrder(day)
  const items = order(s).items
  const needs = ingredientNeeds(s)
  assert.equal(needs.packs, 1)
  assert.equal(
    needs.shortage,
    items.slice(1).reduce((n, i) => n + recipes[menu[i].id].uses.length, 0),
  )
  assert.equal(cook({ ...s, tray: items }).phase, 'cooking')
  assert.equal(buy(s, 'large'), s)
  const purchased = topUp(setBudget(s, 1))
  assert.deepEqual(purchased.pantry!.shelves, needs.missing)
  assert.equal(purchased.debt, s.debt + needs.shortage)
  assert.equal(purchased.today.supplies, needs.shortage)
  assert.equal(topUp(purchased), purchased)
  const ready = cook({ ...purchased, tray: items })
  assert.deepEqual(ready.pantry!.shelves, emptyShelves())
  assert.equal(ready.stock, 0)
  assert.equal(ready.clock, s.clock + serviceTime(s))
  assert.equal(ready.today.cookMinutes, serviceTime(s))
  assert.equal(cook(ready), ready)
  assert.deepEqual(restore(JSON.stringify(ready)), ready)
  assert.equal(ready.today.supplies, purchased.today.supplies)
  assert.deepEqual(morningFor(JSON.stringify({ ...ready, morning: day }), ready), day)
})

test('shopping budgets compare estimates with actual costs, and carry stock and plans into tomorrow', () => {
  let s = setBudget({ ...opening(), level: 7, cash: 20 }, 6)
  const first = purchaseIngredients(s, { kind: 'pack', id: 'milk', count: 3 })
  s = purchaseIngredients(first, { kind: 'pack', id: 'milk', count: 6 })
  assert.equal(s.cash, 12)
  assert.equal(s.today.supplies, 8)
  assert.equal(s.pantry!.shelves.milk, 9)
  assert.equal(s.today.supplies - s.pantry!.budget, 2)
  const adjusted = setBudget(s, 9)
  assert.equal(adjusted.pantry!.openingBudget, 6)
  const next = closeDay(adjusted)
  assert.equal(next.pantry!.budget, 9)
  assert.equal(next.pantry!.openingBudget, null)
  assert.equal(next.today.supplies, 0)
  assert.equal(next.pantry!.shelves.milk, 9)
  const low = { ...s, level: 5 }
  assert.equal(purchaseIngredients(low, { kind: 'pack', id: 'mix', count: 6 }), low)
  const garden = berries({
    ...s,
    clock: 700,
    garden: true,
    room: 'garden',
    today: { ...s.today, planted: 540 },
  })
  assert.ok(garden.pantry!.shelves.berries > 0)
  assert.equal(garden.stock, s.stock)
  assert.equal(garden.today.supplies, s.today.supplies)
})

test('close-of-day orders fit real recipe time and keep their price through service and refresh', () => {
  const morning = opening()
  const late = { ...morning, clock: CLOSE - 15, stock: 5 }
  const s = takeOrder(late)
  assert.deepEqual(order(s).items, [0])
  const ready = cook({ ...s, tray: [0] })
  assert.equal(ready.clock, CLOSE)
  const till = restore(JSON.stringify(serve(ready)))
  assert.equal(order(till).price, 4)
  assert.deepEqual(order(till).items, [0])
  const full = takeOrder({ ...morning, clock: 960 })
  const minutes = order(full).items.reduce((sum, i) => sum + recipes[menu[i].id].minutes, 0)
  assert.equal(serviceTime(full), minutes)
  assert.equal(serviceTime({ ...full, oven: true }), Math.max(15, minutes - 15))
  assert.deepEqual(order(takeOrder({ ...morning, clock: 960, ticket: 1 })).items, [0])
})

import {
  emptyShelves,
  ingredientIds,
  recipes,
  validPantry,
  type Ingredient,
  type Pantry,
  type Shelves,
} from './ingredients'

export const rooms = {
  cafe: '咖啡大厅',
  kitchen: '甜点厨房',
  lounge: '猫咪乐园',
  garden: '花园露台',
}
export type Room = keyof typeof rooms
export const roomIds = Object.keys(rooms) as Room[]
export const pets = [
  ['橘子', 'Mango', '最喜欢追红毛线球'],
  ['雪球', 'Snowy', '轻轻摸头就会呼噜呼噜'],
  ['煤球', 'Pepper', '听到铃铛就会跑过来'],
  ['布丁', 'Pudding', '喜欢在窗边晒太阳'],
  ['星星', 'Star', '总能第一个找到玩具'],
  ['奶盖', 'Cream', '喜欢跟着小店长散步'],
  ['小花', 'Blossom', '见到客人就会招手'],
  ['芝麻', 'Sesame', '最爱把爪爪藏起来'],
  ['豆苗', 'Sprout', '喜欢闻花园里的叶子'],
  ['芋圆', 'Taro', '睡着了也会摇尾巴'],
  ['可可', 'Coco', '是一只跳远小冠军'],
  ['蜜糖', 'Honey', '戴上皇冠就开始巡店'],
]
export const guests = ['小桃', '乐乐', '小晴', '林爷爷', '米娅', '小宇']
export const menu = [
  { id: 'coffee', name: '猫爪拿铁', en: 'cat paw latte', price: 4 },
  { id: 'cake', name: '草莓蛋糕', en: 'slice of strawberry cake', price: 6 },
  { id: 'shake', name: '草莓奶昔', en: 'strawberry milkshake', price: 5 },
  { id: 'bread', name: '牛角面包', en: 'croissant', price: 3 },
] satisfies { id: keyof typeof recipes; name: string; en: string; price: number }[]
export type Item = (typeof menu)[number]
export const levels = [
  { name: '初次开张', count: 3 },
  { name: '陪猫玩耍', count: 3, visits: 1 },
  { name: '进货小能手', count: 4, buy: 3 },
  { name: '花园下午茶', count: 4, patio: 2 },
  { name: '交个朋友', count: 4, visits: 2 },
  { name: '精打细算', count: 4, profit: 10 },
  { name: '草莓丰收', count: 5, harvest: 1 },
  { name: '人气乐园', count: 5, visits: 3 },
  { name: '露台派对', count: 5, patio: 3 },
  { name: '小小会计师', count: 5, profit: 18 },
  { name: '金牌店长', count: 6, visits: 2, profit: 20 },
]
export const OPEN = 9 * 60,
  CLOSE = 17 * 60
export type Cat = {
  id: number
  adopted: number
  vaccinated: boolean
  health: 'well' | 'sick' | 'medicine' | 'rest'
}
export type Payment = {
  paid: number
  coins: number[]
  reaction: 'waiting' | 'angry' | 'honest'
  upset: boolean
}
export type Day = {
  catFood: number
  vet: number
  adoptions: number
  building: number
  shortfall: number
  patIncome: number
  pats: number[]
  patGuest: number

  sales: number
  tips: number
  supplies: number
  cookMinutes: number
  equipment: number
  friends: number
  served: number
  visited: number[]
  fed: number[]
  bought: number
  patio: number
  harvest: number
  planted: number | null
  petted: number[]
}
const fresh = (): Day => ({
  catFood: 0,
  vet: 0,
  adoptions: 0,
  building: 0,
  shortfall: 0,
  patIncome: 0,
  pats: [],
  patGuest: -1,
  sales: 0,
  tips: 0,
  supplies: 0,
  cookMinutes: 0,
  equipment: 0,
  friends: 0,
  served: 0,
  visited: [],
  fed: [],
  bought: 0,
  patio: 0,
  harvest: 0,
  planted: null,
  petted: [],
})
export const start = () => ({
  day: 1,
  level: 0,
  cash: 100,
  debt: 0,
  cats: [] as Cat[],
  food: 0,
  litter: 0,
  extension: 0,
  payment: null as Payment | null,

  hearts: 0,
  stock: 6,
  pantry: null as Pantry | null,
  clock: OPEN,
  nextArrival: OPEN,
  garden: false,
  oven: false,
  room: 'cafe' as Room,
  ticket: 0,
  withFriend: false,
  phase: 'waiting' as 'waiting' | 'cooking' | 'ready',
  tray: [] as number[],
  bond: [] as number[],
  lights: { cafe: true, kitchen: true, lounge: false, garden: false },
  lightMinutes: 0,
  visits: guests.map(() => 0),
  secrets: [] as number[],
  hats: [] as number[],
  today: fresh(),
  history: [] as { day: number; net: number; income: number; cost: number }[],
})
export type Game = ReturnType<typeof start>
export const key = 'miaomiao-cafe-v1'
export const time = (t: number) =>
  [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, '0')).join(':')
export function order(s: Game) {
  const i = (s.day - 1) * 7 + s.today.served * 2 + s.ticket
  const presets = [
    [0, 1],
    [2, 3],
    [1, 3],
    [0, 2],
    [0, 3],
    [2, 1],
  ]
  const items = [...presets[(i + Math.floor(i / 6)) % 6]]
  // A second ticket is a deliberate choice on festival days.
  if (s.ticket === 1 && ['cake', 'bread'].includes(event(s).id)) {
    const special = event(s).id === 'cake' ? 1 : 3
    if (!items.includes(special)) items[0] = special
  }
  // Freeze the party size when the player accepts an order.
  let withFriend = s.phase === 'waiting' ? s.today.friends < extraGuests(s) : s.withFriend
  if (withFriend || (s.level >= 4 && i % 3 === 1)) items.push(items[0])
  if (
    s.pantry &&
    (s.phase === 'waiting'
      ? (s.clock >= 16 * 60 && s.ticket === 1) || s.clock + recipeMinutes(items, s.oven) > CLOSE
      : s.pantry.quickOrder)
  ) {
    items.splice(0, items.length, 0)
    withFriend = false
  }
  return {
    items,
    withFriend,
    guest: i % guests.length,
    price: items.reduce((t, n) => t + menu[n].price, 0),
  }
}
export function event(s: Game) {
  if (s.day === 1) return { id: 'welcome', title: '开张日', info: '第一天先学会接单、做餐和收钱。' }
  return [
    { id: 'cake', title: '甜点节', info: '每单只要有草莓蛋糕，就多赚 2 枚。试试换一单。' },
    { id: 'play', title: '猫咪运动会', info: '乐园每次陪玩多赚 2 枚，记得给猫咪留时间。' },
    { id: 'crop', title: '草莓丰收日', info: '露台今天收获 6 份食材，种下后 1 小时成熟。' },
    { id: 'bread', title: '面包节', info: '每单只要有牛角面包，就多赚 2 枚。试试换一单。' },
    { id: 'patio', title: '花园茶会', info: '每份送到露台的订单，今天额外多赚 2 枚。' },
  ][(s.day - 2) % 5]
}
export function eventTip(s: Game) {
  const id = event(s).id
  return order(s).items.some((i) => menu[i].id === id) || (s.room === 'garden' && id === 'patio') ? 2 : 0
}
export const yieldSize = (s: Game) => (event(s).id === 'crop' ? 6 : 3)
export const playTip = (s: Game, id: number) =>
  (s.bond[id] >= 3 ? 4 : 3) + (event(s).id === 'play' ? 2 : 0)
export function feed(s: Game, id: number) {
  if (
    s.room !== 'lounge' ||
    s.food <= 0 ||
    s.today.fed.includes(id) ||
    !Number.isInteger(id) ||
    id < 0 ||
    id >= s.bond.length
  )
    return s
  return {
    ...s,
    bond: s.bond.map((n, i) => (i === id ? n + 1 : n)),
    hearts: s.hearts + 1,
    food: s.food - 1,
    litter: s.litter + 1,
    today: { ...s.today, fed: [...s.today.fed, id] },
  }
}
export const lighting = (s: Game) => Math.floor(s.lightMinutes / 180)
function elapsed(s: Game, mins: number) {
  const count = Object.values(s.lights).filter(Boolean).length
  const cycles = Math.floor((s.clock + mins - OPEN) / 120) - Math.floor((s.clock - OPEN) / 120)
  return {
    clock: s.clock + mins,
    lightMinutes: s.lightMinutes + mins * count,
    litter: s.litter + cycles * s.cats.length,
  }
}
export const capacity = [1, 3, 6, 12]
export const buildingPrices = [14, 24, 36]
export const adoptionFee = (id: number) => 10 + Math.floor(id / 3) * 2
export const available = (s: Game) => Math.min(s.level + 1, pets.length)
export const hungry = (s: Game) => s.cats.length - s.today.fed.length
export const foodNeeded = (s: Game) => Math.max(0, hungry(s) - s.food)
export const extraGuests = (s: Game) =>
  2 * s.cats.filter((c, i) => c.health === 'well' && s.today.fed.includes(i)).length
export const awaitingGuest = (s: Game) =>
  s.phase === 'waiting' && s.clock < CLOSE && s.clock < s.nextArrival
export const hasGuest = (s: Game) => s.phase !== 'waiting' || (s.clock < CLOSE && !awaitingGuest(s))
export function waitForGuest(s: Game, minutes = CLOSE - OPEN): Game {
  if (!awaitingGuest(s) || minutes <= 0) return s
  return { ...s, ...elapsed(s, Math.min(minutes, s.nextArrival - s.clock)) }
}
export function takeOrder(s: Game): Game {
  if (s.phase !== 'waiting' || !hasGuest(s)) return s
  const o = order(s)
  return {
    ...s,
    room: 'kitchen',
    phase: 'cooking',
    tray: [],
    withFriend: o.withFriend,
    pantry: s.pantry && { ...s.pantry, quickOrder: o.items.length === 1 },
  }
}
export function accounts(s: Game) {
  const d = s.today
  const rent = 5 + s.extension + (s.garden ? 4 : 0)
  const power = 2 + lighting(s) + (s.garden ? 1 : 0) + (s.oven ? 1 : 0)
  const food = foodNeeded(s)
  const due = rent + power + food + s.debt
  const income = d.sales + d.tips + d.patIncome
  const cost =
    rent +
    power +
    food +
    d.supplies +
    d.equipment +
    d.catFood +
    d.vet +
    d.adoptions +
    d.building +
    d.shortfall
  return { rent, power, food, due, income, cost, net: income - cost, closing: s.cash - due }
}
// Keep meals already in the pantry out of tomorrow's cash requirement.
export function reserve(s: Game) {
  const bowlsLeft = Math.max(0, s.food - hungry(s))
  return 5 + s.extension + 2 + Number(s.oven) + Math.max(0, s.cats.length - bowlsLeft)
}
export function adopt(s: Game, id: number): Game {
  const fee = adoptionFee(id)
  if (
    !Number.isInteger(id) ||
    id < 0 ||
    id >= available(s) ||
    s.cats.some((c) => c.id === id) ||
    s.cats.length >= capacity[s.extension] ||
    fee > s.cash
  )
    return s
  return {
    ...s,
    cash: s.cash - fee,
    cats: [...s.cats, { id, adopted: s.day, health: 'well', vaccinated: false }],
    bond: [...s.bond, 0],
    hats: [...s.hats, -1],
    room: 'lounge',
    today: { ...s.today, adoptions: s.today.adoptions + fee },
  }
}
export function expand(s: Game): Game {
  const fee = buildingPrices[s.extension]
  if (!fee || s.cash < fee || s.cats.length < capacity[s.extension]) return s
  return {
    ...s,
    cash: s.cash - fee,
    extension: s.extension + 1,
    today: { ...s.today, building: s.today.building + fee },
  }
}
export function buyFood(s: Game, count: number): Game {
  if (!Number.isInteger(count) || count < 1 || s.cash < count) return s
  return {
    ...s,
    cash: s.cash - count,
    food: s.food + count,
    today: { ...s.today, catFood: s.today.catFood + count },
  }
}
export function scoop(s: Game): Game {
  if (!s.litter) return s
  return { ...s, litter: 0, hearts: s.hearts + 1 }
}
export function vetVisit(s: Game, slot: number): Game {
  const c = s.cats[slot]
  if (!c || c.health === 'rest' || (c.health === 'well' && c.vaccinated)) return s
  const fee = c.health === 'sick' ? 3 : c.health === 'well' ? 2 : 0
  if (s.cash < fee) return s
  const next: Cat =
    c.health === 'well'
      ? { ...c, vaccinated: true }
      : { ...c, health: c.health === 'sick' ? 'medicine' : 'rest' }
  return {
    ...s,
    cats: s.cats.map((x, i) => (i === slot ? next : x)),
    cash: s.cash - fee,
    today: { ...s.today, vet: s.today.vet + fee },
  }
}
export const working = (s: Game, i: number) =>
  s.cats[i]?.health === 'well' && s.today.fed.includes(i) && s.litter < 3
export function canPat(s: Game, i: number) {
  return (
    (s.room === 'cafe' || s.room === 'garden') &&
    working(s, i) &&
    !s.today.pats.includes(i) &&
    s.today.patGuest !== s.today.served &&
    s.phase === 'waiting' &&
    hasGuest(s) &&
    canFit(s, 15 + serviceTime(s))
  )
}
export function patVisit(s: Game, i: number): Game {
  if (!canPat(s, i)) return s
  return {
    ...s,
    ...elapsed(s, 15),
    cash: s.cash + 4,
    hearts: s.hearts + 1,
    today: {
      ...s.today,
      pats: [...s.today.pats, i],
      patGuest: s.today.served,
      patIncome: s.today.patIncome + 4,
    },
  }
}
function recipeMinutes(items: number[], oven: boolean) {
  return Math.max(15, items.reduce((n, i) => n + recipes[menu[i].id].minutes, 0) - (oven ? 15 : 0))
}
export const serviceTime = (s: Game) =>
  s.pantry
    ? recipeMinutes(order(s).items, s.oven)
    : Math.min(
        Math.max(0, CLOSE - s.clock),
        (s.level < 2 ? 60 : s.level < 5 ? 45 : 30) - (s.oven ? 15 : 0),
      )
export const canFit = (s: Game, mins: number) => s.clock + mins <= CLOSE
export function tasks(s: Game) {
  const l = levels[s.level] ?? { count: 6 },
    d = s.today
  const rows = [{ name: '接待客人', value: d.served + d.friends, goal: l.count, unit: '位' }]
  if (l.visits) rows.push({ name: '乐园陪玩', value: d.visited.length, goal: l.visits, unit: '次' })
  if (l.buy) rows.push({ name: '采购食材', value: d.bought, goal: l.buy, unit: '份' })
  if (l.patio) rows.push({ name: '露台送餐', value: d.patio, goal: l.patio, unit: '次' })
  if (l.harvest) rows.push({ name: '采摘草莓', value: d.harvest, goal: l.harvest, unit: '次' })
  if (l.profit) rows.push({ name: '净赚金币', value: accounts(s).net, goal: l.profit, unit: '枚' })
  if (s.level === 0) rows.push({ name: '领养猫咪', value: s.cats.length, goal: 1, unit: '只' })
  if (!l.profit) rows.push({ name: '今天不亏钱', value: accounts(s).net, goal: 0, unit: '枚' })
  return rows
}
export const passed = (s: Game) => tasks(s).every((t) => t.value >= t.goal)
export function ingredientNeeds(s: Game, items = order(s).items) {
  const used = emptyShelves()
  const missing = emptyShelves()
  const packs = Math.min(s.stock, items.length)
  for (const item of items.slice(packs)) {
    for (const id of recipes[menu[item].id].uses) used[id]++
  }
  for (const id of ingredientIds) missing[id] = Math.max(0, used[id] - (s.pantry?.shelves[id] ?? 0))
  return { used, missing, packs, shortage: ingredientIds.reduce((n, id) => n + missing[id], 0) }
}
export const needsSupplies = (s: Game) =>
  s.pantry ? ingredientNeeds(s).shortage > 0 : s.stock < order(s).items.length

export function setBudget(s: Game, amount: number): Game {
  if (!s.pantry || !Number.isSafeInteger(amount) || amount < 0) return s
  return {
    ...s,
    pantry: { ...s.pantry, budget: amount, openingBudget: s.pantry.openingBudget ?? amount },
  }
}

export type IngredientPurchase = { kind: 'order' } | { kind: 'pack'; id: Ingredient; count: 1 | 3 | 6 }
export function purchaseIngredients(s: Game, purchase: IngredientPurchase): Game {
  const pantry = s.pantry
  if (!pantry || s.clock >= CLOSE) return s
  let add: Shelves, price: number, count: number
  if (purchase.kind === 'order') {
    if (s.phase !== 'cooking') return s
    const needs = ingredientNeeds(s)
    if (!needs.shortage) return s
    add = needs.missing
    price = count = needs.shortage
  } else {
    count = purchase.count
    if (
      !ingredientIds.includes(purchase.id) ||
      ![1, 3, 6].includes(count) ||
      (count === 6 && s.level < 7)
    )
      return s
    price = count === 6 ? 5 : count
    if (s.cash < price) return s
    add = { ...emptyShelves(), [purchase.id]: count }
  }
  const shelves = { ...pantry.shelves }
  for (const id of ingredientIds) shelves[id] += add[id]
  return {
    ...s,
    cash: Math.max(0, s.cash - price),
    debt: s.debt + Math.max(0, price - s.cash),
    pantry: { ...pantry, shelves, openingBudget: pantry.openingBudget ?? pantry.budget },
    today: { ...s.today, supplies: s.today.supplies + price, bought: s.today.bought + count },
  }
}

export function cook(s: Game) {
  const need = order(s).items
  if (
    s.phase !== 'cooking' ||
    s.clock >= CLOSE ||
    needsSupplies(s) ||
    !canFit(s, serviceTime(s)) ||
    [...s.tray].sort().join() !== [...need].sort().join()
  )
    return s
  const duration = serviceTime(s)
  const needs = ingredientNeeds(s, need)
  let pantry = s.pantry
  if (pantry) {
    const shelves = { ...pantry.shelves }
    for (const id of ingredientIds) shelves[id] -= needs.used[id]
    pantry = { ...pantry, shelves }
  }
  return {
    ...s,
    phase: 'ready' as const,
    ...elapsed(s, duration),
    stock: s.stock - needs.packs,
    pantry,
    today: { ...s.today, cookMinutes: s.today.cookMinutes + duration },
    room: 'cafe' as Room,
  }
}
export function serve(s: Game): Game {
  if (s.payment || s.phase !== 'ready' || !(s.room === 'cafe' || (s.room === 'garden' && s.garden)))
    return s
  const bill = order(s).price
  const paid = bill > 15 ? 20 : bill > 10 ? 15 : s.today.served === 0 ? 15 : 10
  return { ...s, payment: { paid, coins: [], reaction: 'waiting', upset: false } }
}
export const changeTotal = (p: Payment) => p.coins.reduce((sum, x) => sum + x, 0)
export function settle(s: Game): Game {
  const p = s.payment
  if (!p) return s
  const extra = changeTotal(p) - (p.paid - order(s).price)
  if (extra < 0) return { ...s, payment: { ...p, upset: true, reaction: 'angry' } }
  if (extra > 0 && [0, 3, 4].includes(order(s).guest))
    return { ...s, payment: { ...p, reaction: 'honest' } }
  if (extra > order(s).price + s.cash) return s

  if (s.phase !== 'ready' || !(s.room === 'cafe' || (s.room === 'garden' && s.garden))) return s
  const patio = Number(s.room === 'garden'),
    price = order(s).price,
    guest = order(s).guest
  const tips = patio * 2 + eventTip(s) + (!p.upset && wish(s).ok ? wish(s).bonus : 0)
  return {
    ...s,
    phase: 'waiting' as const,
    pantry: s.pantry && { ...s.pantry, quickOrder: false },
    withFriend: false,
    // Each three gaps average half an hour. Leave a slot for the last guest.
    nextArrival:
      s.clock >= CLOSE
        ? CLOSE
        : Math.max(s.clock, Math.min(CLOSE - 15, s.clock + [30, 15, 45][s.today.served % 3])),
    ticket: 0,
    tray: [],
    visits: s.visits.map((n, i) => n + Number(i === guest)),
    payment: null,
    cash: s.cash + price + tips - extra,
    hearts: Math.max(0, s.hearts + (p.upset ? -1 : 1)),
    today: {
      ...s.today,
      sales: s.today.sales + price,
      shortfall: s.today.shortfall + extra,
      tips: s.today.tips + tips,
      patio: s.today.patio + patio,
      served: s.today.served + 1,
      friends: s.today.friends + Number(s.withFriend),
    },
  }
}
export function buy(s: Game, kind: 'garden' | 'oven' | 'small' | 'large') {
  if (s.pantry && (kind === 'small' || kind === 'large')) return s
  const price = { garden: 0, oven: 25, small: 3, large: 5 }[kind],
    count = kind === 'small' ? 3 : kind === 'large' ? 6 : 0
  if (
    (s.cash < price && !(kind === 'small' && s.stock < order(s).items.length)) ||
    (kind === 'garden' && s.garden) ||
    (kind === 'oven' && s.oven) ||
    s.clock >= CLOSE
  )
    return s
  if (kind === 'garden') return { ...s, garden: true, room: 'garden' as Room }
  if (kind === 'oven')
    return { ...s, oven: true, cash: s.cash - price, today: { ...s.today, equipment: price } }
  return {
    ...s,
    cash: Math.max(0, s.cash - price),
    debt: s.debt + Math.max(0, price - s.cash),
    stock: s.stock + count,
    today: { ...s.today, supplies: s.today.supplies + price, bought: s.today.bought + count },
  }
}
export function care(s: Game, id: number, visit: boolean) {
  const d = s.today
  if (
    !s.cats[id] ||
    s.cats[id].health !== 'well' ||
    (visit
      ? !working(s, id) ||
        s.room !== 'lounge' ||
        d.visited.includes(id) ||
        !canFit(s, 30 + (s.phase === 'cooking' ? serviceTime(s) : 0))
      : d.petted.includes(id))
  )
    return s
  const tip = visit ? playTip(s, id) : 0
  return {
    ...s,
    bond: s.bond.map((n, i) => (i === id ? n + 1 : n)),
    hearts: s.hearts + 1,
    ...elapsed(s, visit ? 30 : 0),
    cash: s.cash + tip,
    today: {
      ...d,
      tips: d.tips + tip,
      visited: visit ? [...d.visited, id] : d.visited,
      petted: visit ? d.petted : [...d.petted, id],
    },
  }
}
export function berries(s: Game) {
  const d = s.today
  if (s.room !== 'garden' || !s.garden || d.harvest) return s
  if (d.planted === null) return canFit(s, 60) ? { ...s, today: { ...d, planted: s.clock } } : s
  if (s.clock < d.planted + 60) return s
  const today = { ...d, harvest: 1 }
  if (s.pantry)
    return {
      ...s,
      today,
      pantry: {
        ...s.pantry,
        shelves: {
          ...s.pantry.shelves,
          berries: s.pantry.shelves.berries + yieldSize(s),
        },
      },
    }
  return { ...s, stock: s.stock + yieldSize(s), today }
}
export function closeDay(s: Game): Game {
  if (s.payment) return s
  const { net, income, cost, closing } = accounts(s)
  const up = passed(s) && s.level < levels.length
  const cats = s.cats.map((c): Cat => {
    if (c.health === 'rest') return { ...c, health: 'well' }
    if (c.health === 'well' && (s.day + 1 - c.adopted) % (c.vaccinated ? 9 : 5) === 2)
      return { ...c, health: 'sick' }
    return c
  })
  return {
    ...start(),
    day: s.day + 1,
    level: s.level + Number(up),
    cash: Math.max(0, closing),
    debt: Math.max(0, -closing),
    cats,
    food: Math.max(0, s.food - hungry(s)),
    extension: s.extension,
    litter: s.litter + hungry(s),
    stock: s.stock,
    // Old saves keep the current day's pricing, tray and receipt until the next opening.
    pantry:
      s.level + Number(up) >= 5
        ? {
            shelves: s.pantry?.shelves ?? emptyShelves(),
            budget: s.pantry?.budget ?? 6,
            openingBudget: null,
            quickOrder: false,
          }
        : null,
    bond: s.bond,
    hearts: s.hearts,
    oven: s.oven,
    visits: s.visits,
    secrets: s.secrets,
    hats: s.hats,
    history: [{ day: s.day, net, income, cost }, ...s.history].slice(0, 7),
  }
}
export type Pair = [string, string]
export const describeOrder = (s: Game): Pair => {
  const foods = order(s).items.map((i) => menu[i])
  return [
    '我想要' + foods.map((x) => x.name).join('和') + '，谢谢！我' + wish(s).text + '。',
    'May I have ' + foods.map((x) => 'a ' + x.en).join(' and ') + ', please? ' + wish(s).en,
  ]
}
export function restore(text: string | null): Game {
  if (!text) return start()
  try {
    const s = JSON.parse(text)
    // The morning snapshot shares one atomic storage write with current progress.
    const priorVersion = !Object.hasOwn(s, 'morning') && !Object.hasOwn(s, 'withFriend')
    delete s.morning
    if (
      !roomIds.includes(s.room) ||
      !Number.isInteger(s.level) ||
      s.level < 0 ||
      s.level > levels.length ||
      !Array.isArray(s.bond) ||
      s.bond.length > pets.length ||
      !Array.isArray(s.tray) ||
      !Array.isArray(s.history) ||
      !['waiting', 'cooking', 'ready'].includes(s.phase) ||
      !Array.isArray(s.today.visited) ||
      !Array.isArray(s.today.petted) ||
      ![s.day, s.clock, s.cash, s.stock, s.today.served, s.ticket].every(
        (n) => Number.isInteger(n) && n >= 0,
      )
    )
      return start()
    if (
      priorVersion &&
      s.day === 1 &&
      s.level === 0 &&
      s.cash === 0 &&
      s.stock === 6 &&
      s.clock === OPEN &&
      !s.cats?.length &&
      !s.debt &&
      !s.today.served &&
      !s.hearts &&
      !s.garden &&
      !s.secrets?.length &&
      s.phase === 'waiting'
    )
      s.cash = 100
    const legacy = s.cats === undefined
    if (
      legacy &&
      s.day === 1 &&
      s.level === 0 &&
      s.cash === 60 &&
      s.clock === OPEN &&
      s.phase === 'waiting' &&
      !s.today.served &&
      !s.hearts &&
      !s.secrets?.length &&
      s.bond.length === 1 &&
      !s.bond[0] &&
      !s.garden
    )
      return start()
    const cats = legacy
      ? s.bond.map((_: number, id: number) => ({
          id,
          adopted: s.day,
          vaccinated: false,
          health: 'well',
        }))
      : s.cats
    if (
      !Array.isArray(cats) ||
      cats.length !== s.bond.length ||
      cats.some((c) => !Number.isInteger(c.id) || !pets[c.id])
    )
      return start()
    const restored: Game = {
      ...start(),
      hats: s.bond.map(() => -1),
      ...s,
      cats,
      extension: legacy ? capacity.findIndex((x) => x >= cats.length) : s.extension,
      today: { ...fresh(), ...s.today },
    }
    if (restored.pantry && !validPantry(restored.pantry)) restored.pantry = null
    if (
      !Number.isInteger(restored.nextArrival) ||
      restored.nextArrival < OPEN ||
      restored.nextArrival > CLOSE
    )
      restored.nextArrival = OPEN
    if (
      restored.payment &&
      (s.phase !== 'ready' ||
        !(s.room === 'cafe' || (s.room === 'garden' && s.garden)) ||
        !Array.isArray(restored.payment.coins) ||
        restored.payment.coins.some((n) => ![1, 2, 5, 10].includes(n)) ||
        ![10, 15, 20].includes(restored.payment.paid) ||
        restored.payment.paid < order(restored).price ||
        changeTotal(restored.payment) > restored.payment.paid)
    )
      return start()
    if (
      !capacity[restored.extension] ||
      restored.cats.length > capacity[restored.extension] ||
      !Number.isInteger(restored.food) ||
      restored.food < 0 ||
      restored.hats.some((i) => !Number.isInteger(i) || i < -1 || i >= 4)
    )
      return start()
    if (
      !Array.isArray(restored.secrets) ||
      !Array.isArray(restored.hats) ||
      !Array.isArray(restored.visits) ||
      !restored.lights
    )
      return start()
    return restored
  } catch {
    return start()
  }
}

export function wish(s: Game) {
  const { guest } = order(s)
  const repeat = s.visits[guest] > 0
  const options = [
    { text: '想在大厅吃', en: 'I would like to sit inside.', ok: s.room === 'cafe' },
    { text: '想看猫咪玩', en: 'I would love to see a cat play.', ok: s.today.visited.length > 0 },
    { text: '想坐在露台', en: 'I would like to sit outside.', ok: s.room === 'garden' },
    { text: '喜欢亮堂堂的大厅', en: 'I like a bright café.', ok: s.room === 'cafe' && s.lights.cafe },
    { text: '想摸摸猫咪', en: 'May I pet a kitten?', ok: s.today.patGuest === s.today.served },
    {
      text: '喜欢安静的自然光',
      en: 'I prefer daylight with the lights off.',
      ok: s.room === 'cafe' && !s.lights.cafe,
    },
  ]
  const target = (guest === 1 || guest === 4) && !s.cats.length ? options[0] : options[guest]
  return { ...target, bonus: repeat ? 2 : 1, repeat }
}

export function morningFor(raw: string | null, game: Game): Game | null {
  if (game.day === 1) return start()
  try {
    const saved = JSON.parse(raw ?? 'null')?.morning
    if (saved) {
      const morning = restore(JSON.stringify(saved))
      if (
        morning.day === game.day &&
        morning.level === game.level &&
        morning.clock === OPEN &&
        morning.phase === 'waiting' &&
        !morning.payment &&
        !morning.today.served
      )
        return morning
    }
  } catch {
    /* An older save may not have a checkpoint. */
  }
  // An untouched later morning from an older install is also safe to replay.
  if (
    game.clock === OPEN &&
    game.phase === 'waiting' &&
    !game.garden &&
    !game.today.served &&
    !game.today.adoptions &&
    !game.today.bought &&
    !game.today.catFood &&
    !game.today.equipment &&
    !game.today.vet &&
    !game.today.building &&
    !game.today.fed.length &&
    !game.today.petted.length
  ) {
    return { ...game, room: 'cafe', ticket: 0 }
  }
  return null
}

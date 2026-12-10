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
]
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
export type Day = {
  sales: number
  tips: number
  supplies: number
  equipment: number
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
  sales: 0,
  tips: 0,
  supplies: 0,
  equipment: 0,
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
  cash: 60,
  hearts: 0,
  stock: 6,
  clock: OPEN,
  garden: false,
  oven: false,
  room: 'cafe' as Room,
  ticket: 0,
  phase: 'waiting' as 'waiting' | 'cooking' | 'ready',
  tray: [] as number[],
  bond: [0],
  lights: { cafe: true, kitchen: true, lounge: false, garden: false },
  lightMinutes: 0,
  visits: guests.map(() => 0),
  secrets: [] as number[],
  hats: [-1],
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
  if (s.level >= 4 && i % 3 === 1) items.push(items[0])
  return { items, guest: i % guests.length, price: items.reduce((t, n) => t + menu[n].price, 0) }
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
    today: { ...s.today, fed: [...s.today.fed, id] },
  }
}
export const lighting = (s: Game) => Math.floor(s.lightMinutes / 180)
function elapsed(s: Game, mins: number) {
  const count = Object.values(s.lights).filter(Boolean).length
  return { clock: s.clock + mins, lightMinutes: s.lightMinutes + mins * count }
}
export function accounts(s: Game) {
  const rent = 5 + (s.garden ? 4 : 0),
    power = 2 + lighting(s) + (s.garden ? 1 : 0) + (s.oven ? 1 : 0),
    food = s.bond.length
  const due = rent + power + food,
    income = s.today.sales + s.today.tips
  const cost = due + s.today.supplies + s.today.equipment
  return { rent, power, food, due, income, cost, net: income - cost, closing: s.cash - due }
}
export const serviceTime = (s: Game) => (s.level < 2 ? 60 : s.level < 5 ? 45 : 30) - (s.oven ? 15 : 0)
export const canFit = (s: Game, mins: number) => s.clock + mins <= CLOSE
export function tasks(s: Game) {
  const l = levels[s.level] ?? { count: 6 },
    d = s.today
  const rows = [{ name: '接待客人', value: d.served, goal: l.count, unit: '位' }]
  if (l.visits) rows.push({ name: '乐园陪玩', value: d.visited.length, goal: l.visits, unit: '次' })
  if (l.buy) rows.push({ name: '采购食材', value: d.bought, goal: l.buy, unit: '份' })
  if (l.patio) rows.push({ name: '露台送餐', value: d.patio, goal: l.patio, unit: '次' })
  if (l.harvest) rows.push({ name: '采摘草莓', value: d.harvest, goal: l.harvest, unit: '次' })
  if (l.profit) rows.push({ name: '净赚金币', value: accounts(s).net, goal: l.profit, unit: '枚' })
  return rows
}
export const passed = (s: Game) => tasks(s).every((t) => t.value >= t.goal)
export function cook(s: Game) {
  const need = order(s).items
  if (
    s.phase !== 'cooking' ||
    s.stock < need.length ||
    !canFit(s, serviceTime(s)) ||
    [...s.tray].sort().join() !== [...need].sort().join()
  )
    return s
  return {
    ...s,
    phase: 'ready' as const,
    ...elapsed(s, serviceTime(s)),
    stock: s.stock - need.length,
    room: 'cafe' as Room,
  }
}
export function deliver(s: Game) {
  if (s.phase !== 'ready' || !(s.room === 'cafe' || (s.room === 'garden' && s.garden))) return s
  const patio = Number(s.room === 'garden'),
    price = order(s).price,
    guest = order(s).guest
  const tips = patio * 2 + eventTip(s) + (wish(s).ok ? wish(s).bonus : 0)
  return {
    ...s,
    phase: 'waiting' as const,
    ticket: 0,
    tray: [],
    visits: s.visits.map((n, i) => n + Number(i === guest)),
    cash: s.cash + price + tips,
    hearts: s.hearts + 1,
    today: {
      ...s.today,
      sales: s.today.sales + price,
      tips: s.today.tips + tips,
      patio: s.today.patio + patio,
      served: s.today.served + 1,
    },
  }
}
export function buy(s: Game, kind: 'garden' | 'oven' | 'small' | 'large') {
  const price = { garden: 0, oven: 25, small: 3, large: 5 }[kind],
    count = kind === 'small' ? 3 : kind === 'large' ? 6 : 0
  if (
    s.cash < price ||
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
    cash: s.cash - price,
    stock: s.stock + count,
    today: { ...s.today, supplies: s.today.supplies + price, bought: s.today.bought + count },
  }
}
export function care(s: Game, id: number, visit: boolean) {
  const d = s.today
  if (
    id < 0 ||
    id >= s.bond.length ||
    (visit ? s.room !== 'lounge' || d.visited.includes(id) || !canFit(s, 30) : d.petted.includes(id))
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
  return { ...s, stock: s.stock + yieldSize(s), today: { ...d, harvest: 1 } }
}
export function closeDay(s: Game): Game {
  const { net, income, cost, closing } = accounts(s)
  const up = passed(s) && s.level < levels.length
  const bond = up ? [...s.bond, 0] : s.bond
  return {
    ...start(),
    day: s.day + 1,
    level: s.level + Number(up),
    cash: Math.max(10, closing),
    stock: s.stock,
    bond,
    hearts: s.hearts,
    oven: s.oven,
    visits: s.visits,
    secrets: s.secrets,
    hats: up ? [...s.hats, -1] : s.hats,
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
export function quiz(s: Game) {
  const o = order(s),
    mins = serviceTime(s),
    serial = s.today.served
  const kind = serial % 3 === 1 ? 'clock' : s.level >= 1 && serial % 3 === 2 ? 'change' : 'total'
  const answer = kind === 'clock' ? s.clock + mins : kind === 'change' ? 20 - o.price : o.price
  const prices = o.items.map((i) => menu[i].price)
  const question: Pair =
    kind === 'clock'
      ? [
          `现在是${time(s.clock)}，做餐要${mins}分钟，几点做好？`,
          `It is ${time(s.clock)}. Cooking takes ${mins} minutes. When will the order be ready?`,
        ]
      : kind === 'change'
        ? [
            `一共${o.price}枚金币，客人给了20枚，找回几枚？`,
            `The bill is ${o.price} coins. They paid twenty. How much change?`,
          ]
        : [
            prices.join('加') + '，一共要付几枚金币？',
            prices.join(' plus ') + '. How many coins altogether?',
          ]
  const step = kind === 'clock' ? (s.level < 2 ? 30 : 15) : 1
  const choices = [answer, answer + step, answer - step]
  if ((s.day + serial) % 2) choices[2] = answer + step * 2
  const shift = (s.day * 2 + serial + s.level) % 3
  const hint =
    kind === 'clock'
      ? `长针走一大格是 5 分钟，向前数 ${mins / 5} 格。`
      : kind === 'change'
        ? `从 ${o.price} 开始往上数，数到 20 一共走几步？`
        : `先从 ${prices[0]} 开始，再往上数 ${prices.slice(1).join(' 格和 ')} 格。`
  return { kind, answer, question, hint, choices: choices.slice(shift).concat(choices.slice(0, shift)) }
}
export function restore(text: string | null): Game {
  if (!text) return start()
  try {
    const s = JSON.parse(text)
    if (
      !roomIds.includes(s.room) ||
      !Number.isInteger(s.level) ||
      s.level < 0 ||
      s.level > levels.length ||
      !Array.isArray(s.bond) ||
      s.bond.length !== s.level + 1 ||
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
    const restored = { ...start(), hats: s.bond.map(() => -1), ...s, today: { ...fresh(), ...s.today } }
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
    { text: '想摸摸猫咪', en: 'May I pet a kitten?', ok: s.today.petted.length > 0 },
    {
      text: '喜欢安静的自然光',
      en: 'I prefer daylight with the lights off.',
      ok: s.room === 'cafe' && !s.lights.cafe,
    },
  ]
  return { ...options[guest], bonus: repeat ? 2 : 1, repeat }
}

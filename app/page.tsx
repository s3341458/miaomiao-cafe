'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  Sparkles,
  CircleHelp,
  Clock3,
  LockKeyhole,
  Music2,
  Music4,
  RotateCcw,
  Settings,
  ShoppingBasket,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  accounts,
  guests,
  event,
  feed,
  yieldSize,
  berries,
  buy,
  canFit,
  care,
  closeDay,
  CLOSE,
  cook,
  needsSupplies,
  purchaseIngredients,
  setBudget,
  serve,
  settle,
  hasGuest,
  awaitingGuest,
  waitForGuest,
  patVisit,
  working,
  scoop,
  available,
  adoptionFee,
  describeOrder,
  key,
  levels,
  menu,
  order,
  passed,
  pets,
  restore,
  morningFor,
  takeOrder,
  type Game,
  roomIds,
  rooms,
  serviceTime,
  start,
  tasks,
  time,
  type Pair,
  type Room,
} from '../game/cafe'
import {
  defaults,
  effect,
  music,
  silence,
  speak,
  type Preferences,
  readPreferences,
} from '../game/sound'
import { discover, flip, secrets } from '../game/discovery'
import { LanguageButton, LanguageContext, useLanguage } from './language'
import { BudgetPlan, IngredientShop } from './pantry'
import { Adoption, Budget, Cashier, FoodShop, Vet } from './management'
import { CatVisit, PlayDate, Stickers } from './explore'
import { Art, Coin, Scene } from './playroom'
import { CatPanel, Clock, Goals, Ledger, Modal, Ticket } from './panels'

const titles = {
  secret: '发现隐藏贴纸！',
  album: '探索贴纸册',
  play: '追玩具',
  shop: '进货商店',
  book: '经营账本',
  close: '今天收工啦？',
  settings: '游戏设置',
  pat: '客人摸猫',
  food: '猫粮铺',
  vet: '兽医诊室',
  till: '收银台',
  adopt: '领养与扩建',
  goal: '今日任务',
  garden: '租下花园露台',
  welcome: '解锁新猫咪！',
  cats: '猫咪图鉴',
  help: '小店长手册',
  restart: '重新开始',
  reset: '重新开始？',
  berry: '露台草莓园',
}
type Panel = keyof typeof titles
const roomIcons = ['coffee', 'cake', 'cat', 'garden']
function Flower() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="art flower"
      aria-hidden="true"
      stroke="#593725"
      strokeWidth="3.3"
      strokeLinejoin="round"
    >
      <path
        d="M32 50V25 M32 45Q12 48 10 31Q28 29 32 45Z M32 45Q52 48 54 31Q36 29 32 45Z"
        fill="#77cf77"
      />
      <path
        d="M23 12C22 0 40 0 41 12C53 8 57 24 45 27C51 39 34 43 32 32C26 43 11 36 19 27C6 24 11 8 23 12Z"
        fill="#ff8883"
      />
      <circle cx="32" cy="21" r="7" fill="#ffda48" />
      <path d="M18 47H46L43 60H21Z" fill="#f59e68" />
      <rect x="15" y="43" width="34" height="7" rx="3" fill="#ffc579" />
    </svg>
  )
}
export default function Home() {
  const [prefs, pref] = useState<Preferences>(defaults)
  const [loaded, load] = useState(false)
  useEffect(() => {
    try {
      pref(readPreferences(localStorage.getItem(key + '-prefs')))
    } catch {}
    load(true)
  }, [])
  useEffect(() => {
    document.documentElement.lang = prefs.language === 'en' ? 'en' : 'zh-CN'
    document.title = prefs.language === 'en' ? 'Kitty Café' : '猫猫咖啡馆'
  }, [prefs.language])
  return (
    <LanguageContext.Provider
      value={{
        language: prefs.language,
        switchLanguage: () => {
          silence()
          pref((p) => ({ ...p, language: p.language === 'en' ? 'zh' : 'en' }))
        },
      }}
    >
      <Cafe prefs={prefs} pref={pref} loaded={loaded} />
    </LanguageContext.Provider>
  )
}
function Cafe({
  prefs,
  pref,
  loaded,
}: {
  prefs: Preferences
  pref: (p: Preferences) => void
  loaded: boolean
}) {
  const { en, t, cat } = useLanguage()

  const [s, set] = useState(start)
  const [morning, saveMorning] = useState<Game | null>(start)
  const [round, bumpRound] = useState(0)
  const [unsaved, storageError] = useState(false)
  const [panel, open] = useState<Panel | null>(null)
  const [toast, say] = useState('')
  const [notice, notify] = useState('')
  const [prize, found] = useState(0)

  const [active, select] = useState(0)
  const [love, celebrate] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const started = useRef(false)
  const o = order(s),
    d = s.today,
    level = levels[s.level],
    mins = serviceTime(s)
  const done = passed(s)
  const current = s.cats[active]
  const needsVet = s.cats.findIndex((c) => c.health === 'sick' || c.health === 'medicine')
  const needsFood = s.cats.findIndex((_, i) => !d.fed.includes(i))
  const needsAttention = needsVet >= 0 || needsFood >= 0 || s.litter >= 3
  const shown = panel === 'restart' || panel === 'reset' ? panel : s.payment ? 'till' : panel
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      const game = restore(raw)
      set(game)
      saveMorning(morningFor(raw, game))
    } catch {
      storageError(true)
    }
    window.speechSynthesis?.getVoices()
    return () => {
      clearTimeout(timer.current)
      music(false)
      silence()
    }
  }, [])
  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(key, JSON.stringify({ ...s, morning }))
      localStorage.setItem(key + '-prefs', JSON.stringify(prefs))
    } catch {
      storageError(true)
    }
  }, [loaded, s, prefs, morning])
  useEffect(() => {
    const visibility = () => {
      music(!document.hidden && prefs.music && started.current)
      if (document.hidden) silence()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [prefs.music])
  useEffect(() => {
    say('')
    notify('')
  }, [en])
  // Only advance idle time. A guest waits patiently through meals, checkout and dialogs.
  const waiting = awaitingGuest(s)
  useEffect(() => {
    if (!loaded || !waiting || shown) return
    const id = window.setInterval(() => {
      if (!document.hidden) set((previous) => waitForGuest(previous, 15))
    }, 2000)
    return () => window.clearInterval(id)
  }, [loaded, waiting, shown])
  function flash(msg: string) {
    clearTimeout(timer.current)
    say(msg)
    timer.current = setTimeout(() => say(''), 2400)
  }
  function sound(f: Parameters<typeof effect>[0]) {
    effect(f, prefs.fx)
  }
  function talk(words: Pair, manual = false) {
    if (!manual && !prefs.narration) return
    notify('')
    speak(words, prefs.language, () =>
      notify(
        en ? 'Check that your device has an English voice installed.' : '请检查设备是否已安装中文语音。',
      ),
    )
  }
  function toggle() {
    pref({ ...prefs, music: !prefs.music })
    music(!prefs.music)
  }
  function unlock() {
    if (!started.current) {
      started.current = true
      music(prefs.music)
    }
  }
  function hide() {
    open(null)
    silence()
    notify('')
  }
  function restart(next: Game) {
    clearTimeout(timer.current)
    set(next)
    saveMorning(next)
    bumpRound((n) => n + 1)
    select(0)
    celebrate(0)
    say('')
    hide()
  }
  function go(r: Room) {
    silence()
    say('')
    sound('tap')
    if (r === 'garden' && !s.garden) {
      open('garden')
      return
    }
    if (r === 'lounge' && s.room !== r) {
      if (needsVet >= 0) select(needsVet)
      else if (needsFood >= 0) select(needsFood)
    }
    set({ ...s, room: r })
    if (r === 'kitchen' && s.phase === 'waiting')
      flash(en ? 'Take an order first!' : '先在大厅接一张订单吧！')
  }
  function add(i: number) {
    if (s.phase !== 'cooking') {
      main()
      return
    }
    if (s.tray.filter((n) => n === i).length >= o.items.filter((n) => n === i).length) {
      flash(en ? 'Check the order and try again!' : '看看订单，再选一次吧！')
      sound('oops')
      return
    }
    set({ ...s, tray: [...s.tray, i] })
    if (s.tray.length + 1 === o.items.length)
      flash(en ? 'Tap the tray to serve!' : '配齐啦！点餐盘去送餐。')
    sound('tap')
    if (prefs.narration && !window.speechSynthesis?.speaking) talk([menu[i].name, menu[i].en])
  }
  const guestName = t(guests[o.guest])
  const action =
    s.phase === 'ready'
      ? s.room === 'garden'
        ? en
          ? 'Serve ' + guestName + ' +2'
          : '送给' + guestName + ' ＋2'
        : s.room === 'cafe'
          ? en
            ? 'Serve ' + guestName
            : '送给' + guestName
          : en
            ? 'Back to café'
            : '回大厅送餐'
      : !hasGuest(s) || !canFit(s, mins)
        ? en
          ? 'View ledger'
          : '查看账本'
        : s.phase === 'waiting'
          ? en
            ? 'Take order'
            : '接待客人'
          : s.room !== 'kitchen'
            ? en
              ? 'Go to kitchen'
              : '去厨房配餐'
            : needsSupplies(s)
              ? en
                ? 'Buy supplies'
                : '补充食材'
              : s.tray.length === o.items.length
                ? en
                  ? s.pantry
                    ? 'Make & take to guest'
                    : 'Take to guest'
                  : s.pantry
                    ? '制作并端给客人'
                    : '端给客人'
                : en
                  ? 'Pick ' + (o.items.length - s.tray.length) + ' more'
                  : '还差 ' + (o.items.length - s.tray.length) + ' 份'
  function main() {
    if (s.phase === 'ready') {
      if (s.room !== 'cafe' && s.room !== 'garden') {
        go('cafe')
        return
      }
      silence()
      say('')
      set(serve(s))
      return
    }
    if (awaitingGuest(s)) {
      set(waitForGuest(s))
      say('')
      return
    }
    if (!hasGuest(s)) {
      open('close')
      return
    }
    if (!canFit(s, mins)) {
      open('close')
      return
    }
    if (s.phase === 'waiting') {
      set(takeOrder(s))
      talk(describeOrder(s))
      sound('tap')
      flash(en ? 'Tap treats or drag them onto the tray.' : '按订单点选餐点，或拖到餐盘上')
      return
    }
    if (s.room !== 'kitchen') {
      go('kitchen')
      return
    }
    if (needsSupplies(s)) {
      open('shop')
      return
    }
    if (s.tray.length !== o.items.length) {
      flash(
        en
          ? 'Pick ' + (o.items.length - s.tray.length) + ' more.'
          : '还差 ' + (o.items.length - s.tray.length) + ' 份，点一下餐点吧！',
      )
      return
    }
    const next = cook(s)
    if (next === s) {
      hide()
      flash(en ? 'Check your time and supplies.' : '时间或食材不足')
      return
    }
    hide()
    set(next)
    sound('cash')
    say('')
    talk(['点一下' + guests[o.guest] + '，把餐送给客人。', 'Tap ' + guestName + ' to serve the order.'])
  }
  function settleBill() {
    const next = settle(s)
    set(next)
    if (next.payment) return
    const lost = next.today.shortfall - d.shortfall
    const tips = next.today.tips - d.tips
    flash(
      lost
        ? en
          ? 'Guest left with ' + lost + ' extra coins'
          : '客人带走了多找的 ' + lost + ' 枚'
        : (en ? 'Paid +' : '收款 ＋') + o.price + (tips ? (en ? '  Tips +' : '　小费 ＋') + tips : ''),
    )
  }
  function apply(next: typeof s, msg: string) {
    if (s === next) return
    set(next)
    if (msg) {
      hide()
      flash(msg)
      sound('tap')
    }
  }
  function paidPat() {
    const next = patVisit(s, active)
    if (next === s) return
    hide()
    set(next)
    celebrate(love + 1)
    sound('pet')
    flash(en ? 'Visit +4 · Time for a break!' : '摸猫 ＋4 · 让猫咪休息一下吧！')
  }
  function clean() {
    if (!s.litter) {
      flash(en ? 'All clean!' : '猫砂盆很干净！')
      return
    }
    apply(scoop(s), en ? 'Clean litter! Heart +1' : '猫砂清理好啦！爱心 ＋1')
  }
  function pet(id: number) {
    if (s.cats[id].health !== 'well') {
      select(id)
      flash(en ? 'Give this cat a quiet place to rest.' : '给这只猫咪一个安静的地方休息吧。')
      return
    }
    const next = care(s, id, false)
    if (next !== s) set(next)
    sound('pet')
    celebrate(love + 1)
    if (id !== active) select(id)
    flash(
      cat(s.cats[id].id) +
        (en
          ? next === s
            ? ' is purring!'
            : ' likes you! Bond +1'
          : next === s
            ? '在咕噜咕噜～'
            : '喜欢你！亲密度 ＋1'),
    )
  }
  function feedPet() {
    if (!current) return
    if (!s.food) {
      open('food')
      return
    }
    const next = feed(s, active)
    if (next === s) return
    set(next)
    celebrate(love + 1)
    sound('pet')
    flash(cat(current.id) + (en ? ' is full! Bond +1' : '吃饱啦！亲密度 ＋1'))
    talk(['谢谢小店长！', 'Thank you for my dinner!'])
  }
  function wearSticker(slot: number, sticker: number) {
    set((game) => ({
      ...game,
      hats: game.hats.map((old, i) => (i === slot ? sticker : old)),
    }))
    sound('tap')
  }
  function secret(index: number) {
    const next = discover(s, index, active)
    if (next === s) {
      open('album')
      return
    }
    set(next)
    sound('win')
    found(index)
    open('secret')
  }
  function light() {
    const next = flip(s, s.room)
    set(next)
    sound('tap')
    flash(
      next.lights[s.room]
        ? en
          ? 'Lights on!'
          : '灯亮啦！'
        : en
          ? 'Lights off. Enjoy the sunshine!'
          : '关灯省电，阳光也很棒',
    )
  }
  function visit() {
    if (current.health !== 'well') {
      open('vet')
      return
    }
    if (!canFit(s, 30 + (s.phase === 'cooking' ? mins : 0))) {
      flash(en ? 'Finish the order or close up first.' : '时间不够啦，先完成订单或打烊吧')
      return
    }
    if (!working(s, active)) {
      if (!d.fed.includes(active)) feedPet()
      else clean()
      return
    }
    open('play')
  }
  function finishPlay() {
    hide()
    const next = care(s, active, true)
    if (next === s) return
    set(next)
    sound('pet')
    celebrate(love + 1)
    flash((en ? 'Playtime! Tips +' : '陪玩半小时，小费 ＋') + (next.cash - s.cash))
    talk([pets[current.id][0] + '玩得好开心！', pets[current.id][1] + ' had a great time!'])
  }
  function purchase(kind: Parameters<typeof buy>[1]) {
    const next = buy(s, kind)
    if (next === s) return
    set(next)
    hide()
    sound('cash')
    flash(
      kind === 'oven'
        ? en
          ? 'Your new oven is ready!'
          : '新烤箱装好啦！'
        : kind === 'garden'
          ? en
            ? 'Garden open! Earn 2 extra per order.'
            : '露台营业啦！送餐多赚 2 枚'
          : (en ? 'Supplies +' : '食材 ＋') + (next.stock - s.stock),
    )
  }
  function finish() {
    const next = closeDay(s)
    saveMorning(next)
    set(next)
    select(Math.max(0, next.bond.length - 1))
    celebrate(0)
    hide()
    if (next.level > s.level) {
      open('welcome')
      sound('win')
      talk([pets[next.level][0] + '可以领养啦！', pets[next.level][1] + ' is ready for adoption!'])
    } else {
      flash((en ? 'Good morning! ' : '早上好！今天是') + t(event(next).title))
      open('goal')
    }
  }
  return (
    <main lang={en ? 'en' : 'zh-CN'} onPointerDownCapture={unlock} onKeyDownCapture={unlock}>
      <div className="game">
        <header>
          <div className="brand">
            <Art id="logo" />
            <h1>{en ? 'Kitty Café' : '猫猫咖啡馆'}</h1>
          </div>
          <button className="day pill" onClick={() => open('goal')}>
            <Art id="sun" />
            <b>{en ? 'Day ' + s.day : '第 ' + s.day + ' 天'}</b>
            <i />
            <Clock3 strokeWidth={2.7} />
            <strong>{time(s.clock)}</strong>
          </button>
          <div className="tools">
            <LanguageButton />
            <button
              className="pill wallet"
              onClick={() => open('book')}
              aria-label={(en ? 'Coins ' : '金币 ') + s.cash}
            >
              <Art id="coin" />
              {s.cash}
            </button>
            <button
              className="pill hearts"
              onClick={() => open('cats')}
              aria-label={(en ? 'Hearts ' : '爱心 ') + s.hearts}
            >
              <Art id="heart" />
              {s.hearts}
            </button>
            <button
              className={'circle music ' + (prefs.music ? 'on' : '')}
              aria-label={prefs.music ? (en ? 'Music off' : '关闭音乐') : en ? 'Music on' : '开启音乐'}
              aria-pressed={prefs.music}
              onClick={toggle}
            >
              {prefs.music ? <Music2 /> : <VolumeX />}
            </button>
            <button
              className="circle"
              onClick={() => open('settings')}
              aria-label={en ? 'Settings' : '游戏设置'}
            >
              <Settings />
            </button>
          </div>
        </header>
        <div className="board">
          <Scene
            key={round + '-' + s.room + '-' + s.day + '-' + d.served + '-' + s.ticket}
            s={s}
            main={main}
            add={add}
            pet={pet}
            removeSticker={(slot) => {
              wearSticker(slot, -1)
              flash(en ? 'Back in the Sticker Book!' : '贴纸收回贴纸册啦！')
            }}
            shop={() => open('shop')}
            restart={() => open('restart')}
            close={() => open('close')}
            plant={() => open('berry')}
            active={active}
            toast={toast}
            celebrate={love}
            onSelect={select}
            light={light}
            secret={secret}
            tip={flash}
            feed={feedPet}
            clean={clean}
            adopt={() => open('adopt')}
            paidPat={() => open('pat')}
          />
          <aside>
            {s.room === 'lounge' ? (
              <CatPanel
                s={s}
                id={active}
                select={select}
                play={visit}
                pet={() => pet(active)}
                adopt={() => open('adopt')}
                vet={() => open('vet')}
                food={() => open('food')}
                feed={feedPet}
                go={() => go('cafe')}
              />
            ) : (
              <Ticket
                s={s}
                action={action}
                shop={() => open('shop')}
                main={main}
                swap={() => {
                  set({ ...s, ticket: 1 - s.ticket })
                  sound('tap')
                }}
                reset={() => set({ ...s, tray: [] })}
                talk={talk}
              />
            )}
            <Goals s={s} show={() => open('goal')} />
          </aside>
        </div>
        <nav aria-label={en ? 'Rooms and shop' : '房间和经营'}>
          {roomIds.map((r, i) => (
            <button
              key={r}
              onClick={() => go(r)}
              aria-current={s.room === r ? 'page' : undefined}
              className={'nav-' + r}
            >
              {i === 3 ? <Flower /> : <Art id={roomIcons[i]} />}
              <span>{t(rooms[r])}</span>
              {r === 'lounge' && needsAttention && (
                <i className="attention" aria-hidden="true">
                  !
                </i>
              )}
              {r === 'garden' && !s.garden && <LockKeyhole className="lock" size={16} />}
            </button>
          ))}
          <button className="nav-shop" onClick={() => open('shop')}>
            <Art id="shop" />
            <span>{en ? 'Shop' : '进货商店'}</span>
          </button>
          <button className="nav-book" onClick={() => open('book')}>
            <Art id="book" />
            <span>{en ? 'Ledger' : '经营账本'}</span>
          </button>
        </nav>
        {unsaved && (
          <div className="warning">
            {en ? 'Cannot save here. Keep this page open.' : '无法保存到浏览器，请保留这个页面。'}
          </div>
        )}
        {notice && !panel && (
          <button className="warning" onClick={() => notify('')}>
            {notice} <X size={15} />
          </button>
        )}
      </div>
      {shown && (
        <Modal key={shown} title={t(titles[shown])} close={hide} locked={shown === 'till'}>
          {shown === 'till' && (
            <>
              <Cashier s={s} update={(payment) => set({ ...s, payment })} send={settleBill} />
              <button className="restart-till" onClick={() => open('restart')}>
                <RotateCcw size={16} />
                {en ? 'Restart' : '重新开始'}
              </button>
            </>
          )}
          {panel === 'restart' && (
            <div className="restart-menu">
              {morning ? (
                <>
                  <p>
                    {en
                      ? 'Go back to 09:00 on day ' + morning.day + '? This undoes only today’s actions.'
                      : '回到第 ' + morning.day + ' 天早上 09:00？只会撤销今天的操作。'}
                  </p>
                  <div className="balance">
                    <Art id="sun" />
                    {en ? 'Cats' : '猫咪'} {morning.cats.length}
                    <Coin>{morning.cash}</Coin>
                  </div>
                  <button className="primary" onClick={() => restart(morning)}>
                    <RotateCcw />
                    {en ? 'Restart today' : '重开今天'}
                  </button>
                </>
              ) : (
                <p>
                  {en
                    ? 'This older save has no morning checkpoint. Restart today will be available tomorrow.'
                    : '旧存档没有今天早上的记录，下一天就能重开当天了。'}
                </p>
              )}
              <button className="soft" onClick={hide}>
                {en ? 'Keep playing' : '继续玩'}
              </button>
              <button className="reset" onClick={() => open('reset')}>
                {en ? 'Start over from day 1' : '从第一天重新开始'}
              </button>
            </div>
          )}
          {panel === 'adopt' && <Adoption s={s} apply={apply} select={select} />}
          {panel === 'food' && <FoodShop s={s} apply={apply} />}
          {panel === 'vet' && current && <Vet s={s} slot={active} apply={apply} talk={talk} />}
          {panel === 'pat' && current && <CatVisit s={s} slot={active} finish={paidPat} />}
          {panel === 'play' && <PlayDate id={current.id} finish={finishPlay} hit={() => sound('pet')} />}
          {panel === 'album' && (
            <Stickers
              s={s}
              active={active}
              select={select}
              wear={(index) => wearSticker(active, index)}
            />
          )}
          {panel === 'secret' && (
            <div className="welcome">
              <Art id={secrets[prize].prize} />
              <h2>{t(secrets[prize].name)}</h2>
              <p>
                {t(secrets[prize].line)}{' '}
                {current
                  ? en
                    ? cat(current.id) + ' is wearing it! Tap the sticker on your cat to take it off.'
                    : '已经给' + cat(current.id) + '戴上了。点猫咪头上的贴纸就能取下哦！'
                  : en
                    ? 'Saved in your sticker book!'
                    : '已放进贴纸册！'}
              </p>
              <button className="primary" onClick={() => open('album')}>
                {en ? 'See stickers' : '看看贴纸册'} <ArrowRight />
              </button>
            </div>
          )}

          {(panel === 'book' || panel === 'close') && (
            <Ledger
              s={s}
              budget={(amount) => set((previous) => setBudget(previous, amount))}
              closing={panel === 'close'}
              finish={finish}
              close={hide}
            />
          )}
          {panel === 'settings' && (
            <>
              <div className="setting">
                <Music4 />
                {en ? 'Music' : '背景音乐'}{' '}
                <button className="soft" onClick={toggle}>
                  {prefs.music ? (en ? 'On' : '开') : en ? 'Off' : '关'}
                </button>
              </div>
              <div className="setting">
                <Volume2 />
                {en ? 'Sound effects' : '游戏音效'}{' '}
                <button className="soft" onClick={() => pref({ ...prefs, fx: !prefs.fx })}>
                  {prefs.fx ? (en ? 'On' : '开') : en ? 'Off' : '关'}
                </button>
              </div>
              <div className="setting">
                <Volume2 />
                {en ? 'Read aloud' : '自动朗读'}
                <button
                  className="soft narration"
                  aria-pressed={prefs.narration}
                  onClick={() => {
                    silence()
                    pref({ ...prefs, narration: !prefs.narration })
                    if (!prefs.narration) talk(['欢迎来到猫猫咖啡馆！', 'Welcome to Kitty Café!'], true)
                  }}
                >
                  {prefs.narration ? (en ? 'On' : '开') : en ? 'Off' : '关'}
                </button>
              </div>
              <p>{en ? 'Tap the speaker to hear an order again.' : '点小喇叭，可以再听一遍订单。'}</p>
              <button className="primary" onClick={() => open('help')}>
                <CircleHelp />
                {en ? 'How to play' : '怎么玩'}
              </button>
              <button className="soft more" onClick={() => open('album')}>
                <Sparkles size={17} />
                {en ? 'Sticker Book' : '探索贴纸册'}　{s.secrets.length} / 4
              </button>
              <button className="reset" onClick={() => open('reset')}>
                {en ? 'Erase progress and start over' : '清除进度，重新开始'}
              </button>
            </>
          )}
          {panel === 'reset' && (
            <>
              <p>
                {en
                  ? 'Erase this café and all its progress? Your new café starts with 100 coins and no cats.'
                  : '将清除这家店的全部进度。新店有 100 枚金币，0 只猫。确定从第一天开始吗？'}
              </p>
              <div className="choice-row">
                <button className="primary" onClick={hide}>
                  {en ? 'Keep playing' : '继续玩'}
                </button>
                <button className="soft" onClick={() => restart(start())}>
                  {en ? 'Erase progress' : '确认清除'}
                </button>
              </div>
            </>
          )}
          {panel === 'help' && (
            <>
              {en ? (
                <>
                  <p>
                    1. Open from 09:00 to 17:00. Take an order, pick the treats, then tap the tray. Tap
                    your guest to serve.
                  </p>
                  <p>
                    2. Look at the bill and the coins the guest gives you. Tap coins to put change on the
                    tray, then hand it over.
                  </p>
                  <p>
                    3. Start with 100 coins and no cats. Adopt your first cat for 10 coins in the Cat
                    Room. Winning a level unlocks a new cat for adoption.
                  </p>
                  <p>
                    4. Buy food and feed each cat once a day. Guests arrive about 30 game minutes after
                    checkout until 17:00. Healthy, fed cats attract friends. They pay 4 coins for a
                    petting visit. Scoop the litter and let tired cats rest.
                  </p>
                  <p>
                    5. Visit the vet for vaccinations. If a cat feels sick, visit the vet and follow
                    their instructions. These are pretend visits in the game.
                  </p>
                  <p>
                    6. Check the ledger before you expand. Cover your bills, meet your goals and close
                    up. The heart menu has sticker clues. Progress saves in this browser.
                  </p>
                </>
              ) : (
                <>
                  <p>① 营业时间 09:00–17:00。点客人接单，选齐餐点后点餐盘，再点客人送餐。</p>
                  <p>② 看账单和客人递来的钱。点硬币放进找零盘，再把零钱交给客人。</p>
                  <p>
                    ③ 开店有 100 枚启动金币，去猫咪乐园花 10 枚领养第一只猫。过关会解锁更多可领养的猫咪。
                  </p>
                  <p>
                    ④ 每天买猫粮，每只猫吃一份。结账后平均过 30 分钟来下一桌，直到
                    17:00。健康吃饱的猫还能吸引客人结伴来，客人摸猫付 4
                    枚。记得铲猫砂，猫累了就让它休息。
                  </p>
                  <p>
                    ⑤ 健康时去兽医诊室接种疫苗。生病先找兽医，再按医嘱喂药。这里是模拟照顾猫咪的游戏。
                  </p>
                  <p>
                    ⑥
                    扩建前先看账本。完成目标，收入够付账单再打烊。点爱心看贴纸线索，进度保存在本机浏览器。
                  </p>
                </>
              )}
              <button className="primary" onClick={hide}>
                {en ? 'Got it' : '知道啦'}
              </button>
            </>
          )}
          {panel === 'shop' && (
            <>
              <button className="product" onClick={() => open('food')}>
                <Art id="food" />
                {en ? 'Buy cat food' : '购买猫粮'} · {s.food}
                <ArrowRight />
              </button>
              {s.pantry ? (
                <IngredientShop
                  s={s}
                  budget={(amount) => set((previous) => setBudget(previous, amount))}
                  buy={(purchase) => set((previous) => purchaseIngredients(previous, purchase))}
                  back={() => {
                    go('kitchen')
                    hide()
                  }}
                />
              ) : (
                <>
                  <div className="balance">
                    <ShoppingBasket />
                    {en ? 'Supplies · ' + s.stock : '食材 ' + s.stock + ' 份'}
                    <Coin>{s.cash}</Coin>
                  </div>
                  <p>
                    {en
                      ? 'Use 1 supply per item. Save ' + accounts(s).due + ' coins for bills.'
                      : '每样餐点用 1 份食材。打烊还要留 ' + accounts(s).due + ' 枚。'}
                  </p>
                </>
              )}
              {(
                [
                  ['small', 'bread', '小份食材', '3 份，每份 1 枚', 3],
                  ['large', 'cake', '大份食材', '6 份，省 1 枚', 5],
                  ['oven', 'shop', '快速烤箱', '永久快 15 分钟，电费每天加 1', 25],
                ] as const
              )
                .filter(([kind]) => !s.pantry || kind === 'oven')
                .map(([kind, icon, name, detail, price]) => (
                  <button
                    key={kind}
                    className="product"
                    disabled={
                      (kind === 'oven' && s.oven) ||
                      (s.cash < price && !(kind === 'small' && needsSupplies(s))) ||
                      s.clock >= CLOSE
                    }
                    onClick={() => purchase(kind)}
                  >
                    <Art id={icon} />
                    <span>
                      {t(name)}
                      <small>
                        {kind === 'small' && s.cash < price && needsSupplies(s)
                          ? en
                            ? 'Pay the rest at closing'
                            : '余款记账，打烊时付'
                          : t(detail)}
                      </small>
                      {buy(s, kind) !== s && (
                        <small>
                          {en ? 'After bills ' : '付账后剩 '}
                          {accounts(buy(s, kind)).closing}
                        </small>
                      )}
                    </span>
                    {kind === 'oven' && s.oven ? en ? 'Owned' : '已买' : <Coin>{price}</Coin>}
                  </button>
                ))}
              {!s.pantry && (
                <p>
                  {en
                    ? 'Out of stock and coins? Take a small pack and pay the balance at closing.'
                    : '食材不够又没钱？小份食材可以先记账，打烊结算。'}
                </p>
              )}
            </>
          )}
          {panel === 'garden' && (
            <>
              <Art id="garden" className="preview" />
              <h3>{en ? 'Pay 5 today, earn 2 extra per order' : '今天多付 5 枚，每单多赚 2 枚'}</h3>
              <p>
                {en
                  ? 'Pay 4 for rent and 1 for power at closing. Bring meals here to earn tips. Plant berries once today for ' +
                    yieldSize(s) +
                    (s.pantry
                      ? ' strawberries. Choose again tomorrow.'
                      : ' supplies. Choose again tomorrow.')
                  : '房租 4 枚，电费 1 枚，打烊时付。餐做好后到露台送餐。每天还能种一次草莓，收获 ' +
                    yieldSize(s) +
                    (s.pantry
                      ? ' 份草莓！明天可重新决定是否租用。'
                      : ' 份食材！明天可重新决定是否租用。')}
              </p>
              <Budget s={s} next={buy(s, 'garden')} />
              <button
                className="primary space"
                disabled={s.clock >= CLOSE}
                onClick={() => purchase('garden')}
              >
                {en ? 'Rent for today' : '租用一天'} <ArrowRight />
              </button>
            </>
          )}
          {panel === 'berry' && (
            <>
              <Art id="garden" className="preview" />
              <p>
                {en
                  ? 'Berries grow in 1 hour and give you ' +
                    yieldSize(s) +
                    (s.pantry
                      ? ' strawberries. Use them in cakes or shakes.'
                      : ' supplies. Serve guests or play with cats while you wait.')
                  : '种下草莓后等 1 小时，收获 ' +
                    yieldSize(s) +
                    (s.pantry ? ' 份草莓，可以做蛋糕和奶昔。' : ' 份食材。等待时可以接单或去乐园陪玩。')}
              </p>
              <button
                className="primary"
                disabled={
                  !!d.harvest || (d.planted === null ? !canFit(s, 60) : s.clock < d.planted + 60)
                }
                onClick={() => {
                  set(berries(s))
                  hide()
                  sound('cash')
                  flash(
                    d.planted === null
                      ? en
                        ? 'Come back in an hour!'
                        : '种好啦！一小时后回来吧'
                      : en
                        ? (s.pantry ? 'Strawberries +' : 'Supplies +') + yieldSize(s)
                        : '收获了 ' + yieldSize(s) + (s.pantry ? ' 份草莓！' : ' 份食材！'),
                  )
                }}
              >
                {d.harvest
                  ? en
                    ? 'Picked today'
                    : '今天已收获'
                  : d.planted === null
                    ? canFit(s, 60)
                      ? en
                        ? 'Plant berries'
                        : '种下草莓'
                      : en
                        ? 'Plant tomorrow'
                        : '明天再种吧'
                    : s.clock < d.planted + 60
                      ? en
                        ? 'Ready at ' + time(d.planted + 60)
                        : time(d.planted + 60) + ' 成熟'
                      : en
                        ? 'Pick berries'
                        : '采摘草莓'}
              </button>
            </>
          )}
          {panel === 'goal' && (
            <>
              {s.pantry && s.pantry.openingBudget === null && (
                <BudgetPlan s={s} update={(amount) => set((previous) => setBudget(previous, amount))} />
              )}
              <Clock value={s.clock} />
              {s.history.length > 0 && (
                <p className="balance">
                  {en ? 'Yesterday’s profit' : '昨天的盈亏'} <b>{s.history[0].net}</b>
                  {en ? 'Cash now' : '现在有'} <Coin>{s.cash}</Coin>
                </p>
              )}
              <div className="hint">
                <b>{t(event(s).title)}</b>　{t(event(s).info)}
              </div>
              <h3>
                {level
                  ? (en ? 'Level ' + (s.level + 1) + ' · ' : '第 ' + (s.level + 1) + ' 关 · ') +
                    t(level.name)
                  : en
                    ? 'Free play'
                    : '自由经营'}
                　{time(s.clock)} – 17:00
              </h3>
              {tasks(s).map((task) => (
                <div className="task" key={task.name}>
                  {task.goal === 0
                    ? en
                      ? 'Cover all costs'
                      : '收入够付今天的开销'
                    : en
                      ? t(task.name) + ' · ' + task.goal
                      : task.name + ' ' + task.goal + ' ' + task.unit}
                  <span>
                    {task.value >= task.goal ? (
                      <Check />
                    ) : task.goal === 0 ? (
                      en ? (
                        'Need ' + -task.value
                      ) : (
                        '还差 ' + -task.value
                      )
                    ) : (
                      task.value + ' / ' + task.goal
                    )}
                  </span>
                </div>
              ))}
              {level && (
                <div className="reward">
                  <Art id={'pet' + (s.level + 1)} />
                  <span>
                    {en
                      ? 'Unlock ' + cat(s.level + 1) + ' for adoption!'
                      : '过关后可以领养' + cat(s.level + 1) + '！'}
                    <small>{en ? 'Save 1 more coin a day for food.' : '每天多准备 1 枚猫粮钱'}</small>
                  </span>
                </div>
              )}
              <p>
                {done
                  ? en
                    ? 'Goals met! Keep playing or close up.'
                    : '目标完成！可以继续营业，也可以打烊。'
                  : en
                    ? 'Plan your day. Time only moves when you work.'
                    : '想一想今天先做什么，只有做事才花时间。'}
              </p>
              <div className="choice-row">
                <button className="soft" onClick={() => open('help')}>
                  {en ? 'How to play' : '怎么玩'}
                </button>
                <button className="primary" onClick={() => (done ? open('close') : hide())}>
                  {done ? (en ? 'Close up' : '去打烊') : en ? 'Keep playing' : '继续营业'}
                </button>
              </div>
            </>
          )}
          {panel === 'welcome' && (
            <div className="welcome">
              <Art id={'pet' + s.level} />
              <h2>{cat(s.level)}</h2>
              <p className="balance">
                {en ? 'Profit yesterday' : '昨天净赚'} <b>+{s.history[0].net}</b>
                {en ? 'Cash now' : '现在有'} <Coin>{s.cash}</Coin>
              </p>
              <p>
                {en
                  ? t(pets[s.level][2]) +
                    '. Adopt for ' +
                    adoptionFee(s.level) +
                    ' coins in the Cat Room.'
                  : pets[s.level][2] + '。去猫咪乐园花 ' + adoptionFee(s.level) + ' 枚就能领养。'}
              </p>
              <p className="hint">
                {en
                  ? t(event(s).title) + '! ' + t(event(s).info)
                  : '今天是' + event(s).title + '！' + event(s).info}
              </p>
              <button className="primary" onClick={() => open('goal')}>
                {level ? (en ? 'New goals' : '看看新目标') : en ? 'Start free play' : '开启自由经营'}{' '}
                <ArrowRight />
              </button>
            </div>
          )}
          {panel === 'cats' && (
            <>
              <button className="primary" onClick={() => open('adopt')}>
                {en ? 'Adopt & expand' : '领养与扩建'}
              </button>
              <button className="soft" onClick={() => open('album')}>
                <Sparkles size={17} />
                {en ? 'Sticker Book' : '探索贴纸册'}　{s.secrets.length} / 4
              </button>
              <p>
                {en
                  ? 'Cats ' +
                    s.bond.length +
                    ' / ' +
                    pets.length +
                    ' · Food ' +
                    s.bond.length +
                    ' coins a day'
                  : '已结识 ' +
                    s.bond.length +
                    ' / ' +
                    pets.length +
                    ' 只猫 · 每日猫粮 ' +
                    s.bond.length +
                    ' 枚'}
              </p>
              <div className="collection">
                {pets.map(([name], id) => (
                  <button
                    key={name}
                    disabled={!s.cats.some((c) => c.id === id)}
                    onClick={() => {
                      select(s.cats.findIndex((c) => c.id === id))
                      hide()
                      set({ ...s, room: 'lounge' })
                    }}
                  >
                    <Art id={'pet' + id} />
                    <b>{cat(id)}</b>
                    <small>
                      {s.cats.some((c) => c.id === id)
                        ? (en ? 'Bond ' : '亲密度 ') + s.bond[s.cats.findIndex((c) => c.id === id)]
                        : id < available(s)
                          ? en
                            ? 'Available'
                            : '可领养'
                          : en
                            ? 'Win level ' + id
                            : '过第 ' + id + ' 关'}
                    </small>
                  </button>
                ))}
              </div>
            </>
          )}
          {notice && <p className="warning">{notice}</p>}
        </Modal>
      )}
    </main>
  )
}

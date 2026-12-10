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
  Settings,
  ShoppingBasket,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  accounts,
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
  deliver,
  describeOrder,
  key,
  levels,
  menu,
  order,
  passed,
  pets,
  quiz,
  restore,
  roomIds,
  rooms,
  serviceTime,
  start,
  tasks,
  time,
  type Pair,
  type Room,
} from '../game/cafe'
import { defaults, effect, music, silence, speak, type Preferences, type Voice } from '../game/sound'
import { discover, flip, secrets } from '../game/discovery'
import { PlayDate, Stickers } from './explore'
import { Art, Coin, Scene } from './playroom'
import { CatPanel, Challenge, Goals, Ledger, Modal, Replay, Ticket } from './panels'

const titles = {
  secret: '发现隐藏贴纸！',
  album: '探索贴纸册',
  play: '追玩具',
  shop: '进货商店',
  book: '经营账本',
  close: '今天收工啦？',
  settings: '游戏设置',
  quiz: '小店长算一算',
  goal: '今日任务',
  garden: '租下花园露台',
  welcome: '新伙伴来啦！',
  cats: '猫咪图鉴',
  help: '小店长手册',
  reset: '重新开始？',
  berry: '露台草莓园',
}
type Panel = keyof typeof titles
const roomIcons = ['coffee', 'cake', 'cat', 'garden']
const opts: [Voice, string][] = [
  ['zh', '中文'],
  ['en', 'English'],
  ['both', '中英双语'],
  ['off', '关闭'],
]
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
  const [s, set] = useState(start)
  const [prefs, pref] = useState<Preferences>(defaults)
  const [loaded, load] = useState(false)
  const [unsaved, storageError] = useState(false)
  const [panel, open] = useState<Panel | null>(null)
  const [toast, say] = useState('')
  const [notice, notify] = useState('')
  const [prize, found] = useState(0)
  const [mistakes, miss] = useState(0)
  const [active, select] = useState(0)
  const [love, celebrate] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const started = useRef(false)
  const o = order(s),
    d = s.today,
    level = levels[s.level],
    mins = serviceTime(s)
  const done = passed(s)
  useEffect(() => {
    try {
      set(restore(localStorage.getItem(key)))
      const p = JSON.parse(localStorage.getItem(key + '-prefs') || 'null')
      if (p && opts.some(([v]) => v === p.voice)) pref({ ...defaults, ...p })
    } catch {
      storageError(true)
    }
    load(true)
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
      localStorage.setItem(key, JSON.stringify(s))
      localStorage.setItem(key + '-prefs', JSON.stringify(prefs))
    } catch {
      storageError(true)
    }
  }, [loaded, s, prefs])
  useEffect(() => {
    const visibility = () => {
      music(!document.hidden && prefs.music && started.current)
      if (document.hidden) silence()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [prefs.music])
  function flash(msg: string) {
    clearTimeout(timer.current)
    say(msg)
    timer.current = setTimeout(() => say(''), 2400)
  }
  function sound(f: Parameters<typeof effect>[0]) {
    effect(f, prefs.fx)
  }
  function talk(words: Pair, v: Voice = prefs.voice) {
    notify('')
    speak(words, v, () => notify('这台设备暂时不能朗读，请检查系统的中英文语音。'))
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
  function go(r: Room) {
    silence()
    say('')
    sound('tap')
    if (r === 'garden' && !s.garden) {
      open('garden')
      return
    }
    set({ ...s, room: r })
    if (r === 'kitchen' && s.phase === 'waiting') flash('先在大厅接一张订单吧！')
  }
  function add(i: number) {
    if (s.phase !== 'cooking') {
      main()
      return
    }
    if (s.tray.filter((n) => n === i).length >= o.items.filter((n) => n === i).length) {
      flash('看看订单，再选一次吧！')
      sound('oops')
      return
    }
    set({ ...s, tray: [...s.tray, i] })
    sound('tap')
    if (prefs.voice !== 'off' && !window.speechSynthesis?.speaking) talk([menu[i].name, menu[i].en])
  }
  const action =
    s.phase === 'ready'
      ? s.room === 'garden'
        ? '露台送餐 ＋2'
        : s.room === 'cafe'
          ? '送餐收钱'
          : '回大厅送餐'
      : !canFit(s, mins)
        ? '打烊结账'
        : s.phase === 'waiting'
          ? '接待客人'
          : s.room !== 'kitchen'
            ? '去厨房配餐'
            : s.stock < o.items.length
              ? '补充食材'
              : s.tray.length === o.items.length
                ? '开始制作'
                : '选好餐点'
  function main() {
    if (s.phase === 'ready') {
      if (s.room !== 'cafe' && s.room !== 'garden') {
        go('cafe')
        return
      }
      const next = deliver(s)
      set(next)
      sound('cash')
      flash(
        '收款 ＋' +
          o.price +
          (next.cash - s.cash > o.price ? '　小费 ＋' + (next.cash - s.cash - o.price) : '') +
          '　爱心 ＋1',
      )
      talk(['谢谢，真好吃！', 'Thank you! That was delicious!'])
      if (!passed(s) && passed(next)) sound('win')
      return
    }
    if (!canFit(s, mins)) {
      open('close')
      return
    }
    if (s.phase === 'waiting') {
      set({ ...s, room: 'kitchen', phase: 'cooking', tray: [] })
      talk(describeOrder(s))
      sound('tap')
      flash('按订单点选餐点，或拖到餐盘上')
      return
    }
    if (s.room !== 'kitchen') {
      go('kitchen')
      return
    }
    if (s.stock < o.items.length) {
      open('shop')
      return
    }
    if (s.tray.length !== o.items.length) {
      flash('还差 ' + (o.items.length - s.tray.length) + ' 份，点一下餐点吧！')
      return
    }
    miss(0)
    open('quiz')
    talk(quiz(s).question)
  }
  function answer(n: number) {
    if (n !== quiz(s).answer) {
      miss(mistakes + 1)
      sound('oops')
      talk(['别着急，再试试！', 'Take your time. Try again!'])
      return
    }
    const next = cook(s)
    if (next === s) {
      hide()
      flash('时间或食材不足')
      return
    }
    hide()
    set(next)
    sound('cash')
    flash('答对啦！把餐盘送给客人吧')
    talk(['答对啦！可以送餐了。', 'Well done! Time to serve.'])
  }
  function pet(id: number) {
    const next = care(s, id, false)
    if (next !== s) set(next)
    sound('pet')
    celebrate(love + 1)
    if (id !== active) select(id)
    flash(pets[id][0] + (next === s ? '在咕噜咕噜～' : '喜欢你！亲密度 ＋1'))
  }
  function feedPet() {
    const next = feed(s, active)
    if (next === s) return
    set(next)
    celebrate(love + 1)
    sound('pet')
    flash(pets[active][0] + '吃饱啦！亲密度 ＋1')
    talk(['谢谢小店长！', 'Thank you for my dinner!'])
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
    flash(next.lights[s.room] ? '灯亮啦！' : '关灯省电，阳光也很棒')
  }
  function visit() {
    if (!canFit(s, 30 + (s.phase === 'cooking' ? mins : 0))) {
      flash('时间不够啦，先完成订单或打烊吧')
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
    flash('陪玩半小时，小费 ＋' + (next.cash - s.cash))
    talk([pets[active][0] + '玩得好开心！', pets[active][1] + ' had a great time!'])
  }
  function purchase(kind: Parameters<typeof buy>[1]) {
    const next = buy(s, kind)
    if (next === s) return
    set(next)
    hide()
    sound('cash')
    flash(
      kind === 'oven'
        ? '新烤箱装好啦！'
        : kind === 'garden'
          ? '露台营业啦！送餐多赚 2 枚'
          : '食材 ＋' + (next.stock - s.stock),
    )
  }
  function finish() {
    const next = closeDay(s)
    set(next)
    select(next.bond.length - 1)
    celebrate(0)
    hide()
    if (next.level > s.level) {
      open('welcome')
      sound('win')
      talk([
        '欢迎' + pets[next.level][0] + '加入咖啡馆！',
        'Welcome to our café, ' + pets[next.level][1] + '!',
      ])
    } else {
      flash('早上好！今天是' + event(next).title)
      open('goal')
    }
  }
  const gardenWords: Pair = [
    '花园每天多花五枚。每单多赚两枚，送几单能赚回来？',
    'The garden costs five coins a day. Each order earns two extra coins. How many orders will cover the cost?',
  ]
  return (
    <main onPointerDownCapture={unlock} onKeyDownCapture={unlock}>
      <div className="game">
        <header>
          <div className="brand">
            <Art id="logo" />
            <h1>猫猫咖啡馆</h1>
          </div>
          <button className="day pill" onClick={() => open('goal')}>
            <Art id="sun" />
            <b>第 {s.day} 天</b>
            <i />
            <Clock3 strokeWidth={2.7} />
            <strong>{time(s.clock)}</strong>
          </button>
          <div className="tools">
            <button className="pill wallet" onClick={() => open('book')} aria-label={'金币 ' + s.cash}>
              <Art id="coin" />
              {s.cash}
            </button>
            <button className="pill hearts" onClick={() => open('cats')} aria-label={'爱心 ' + s.hearts}>
              <Art id="heart" />
              {s.hearts}
            </button>
            <button
              className={'circle music ' + (prefs.music ? 'on' : '')}
              aria-label={prefs.music ? '关闭音乐' : '开启音乐'}
              aria-pressed={prefs.music}
              onClick={toggle}
            >
              {prefs.music ? <Music2 /> : <VolumeX />}
            </button>
            <button className="circle" onClick={() => open('settings')} aria-label="游戏设置">
              <Settings />
            </button>
          </div>
        </header>
        <div className="board">
          <Scene
            key={s.room + '-' + s.day + '-' + d.served + '-' + s.ticket}
            s={s}
            main={main}
            add={add}
            pet={pet}
            shop={() => open('shop')}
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
          />
          <aside>
            {s.room === 'lounge' ? (
              <CatPanel s={s} id={active} select={select} play={visit} pet={() => pet(active)} />
            ) : (
              <Ticket
                s={s}
                action={action}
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
        <nav aria-label="房间和经营">
          {roomIds.map((r, i) => (
            <button
              key={r}
              onClick={() => go(r)}
              aria-current={s.room === r ? 'page' : undefined}
              className={'nav-' + r}
            >
              {i === 3 ? <Flower /> : <Art id={roomIcons[i]} />}
              <span>{rooms[r]}</span>
              {r === 'garden' && !s.garden && <LockKeyhole className="lock" size={16} />}
            </button>
          ))}
          <button className="nav-shop" onClick={() => open('shop')}>
            <Art id="shop" />
            <span>进货商店</span>
          </button>
          <button className="nav-book" onClick={() => open('book')}>
            <Art id="book" />
            <span>经营账本</span>
          </button>
        </nav>
        {unsaved && <div className="warning">无法保存到浏览器，请保留这个页面。</div>}
        {notice && !panel && (
          <button className="warning" onClick={() => notify('')}>
            {notice} <X size={15} />
          </button>
        )}
      </div>
      {panel && (
        <Modal title={titles[panel]} close={hide}>
          {panel === 'play' && <PlayDate id={active} finish={finishPlay} hit={() => sound('pet')} />}
          {panel === 'album' && (
            <Stickers
              s={s}
              active={active}
              wear={(index) => {
                set({ ...s, hats: s.hats.map((n, i) => (i === active ? index : n)) })
                sound('tap')
              }}
            />
          )}
          {panel === 'secret' && (
            <div className="welcome">
              <Art id={secrets[prize].prize} />
              <h2>{secrets[prize].name}</h2>
              <p>
                {secrets[prize].line} 已经给{pets[active][0]}戴上了。
              </p>
              <button className="primary" onClick={() => open('album')}>
                看看贴纸册 <ArrowRight />
              </button>
            </div>
          )}
          {panel === 'quiz' && <Challenge s={s} mistakes={mistakes} answer={answer} talk={talk} />}
          {(panel === 'book' || panel === 'close') && (
            <Ledger s={s} closing={panel === 'close'} finish={finish} close={hide} />
          )}
          {panel === 'settings' && (
            <>
              <div className="setting">
                <Music4 />
                背景音乐{' '}
                <button className="soft" onClick={toggle}>
                  {prefs.music ? '开' : '关'}
                </button>
              </div>
              <div className="setting">
                <Volume2 />
                游戏音效{' '}
                <button className="soft" onClick={() => pref({ ...prefs, fx: !prefs.fx })}>
                  {prefs.fx ? '开' : '关'}
                </button>
              </div>
              <h3>自动朗读</h3>
              <div className="voice-options">
                {opts.map(([v, name]) => (
                  <button
                    className={'soft ' + (prefs.voice === v ? 'chosen' : '')}
                    key={v}
                    onClick={() => {
                      pref({ ...prefs, voice: v })
                      talk(['欢迎来到猫猫咖啡馆！', 'Welcome to the cat café!'], v)
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <p>订单上随时可以点「中」或「EN」再听一遍。</p>
              <button className="primary" onClick={() => open('help')}>
                <CircleHelp />
                怎么玩
              </button>
              <button className="soft more" onClick={() => open('album')}>
                <Sparkles size={17} />
                探索贴纸册　{s.secrets.length} / 4
              </button>
              <button className="reset" onClick={() => open('reset')}>
                清除进度，重新开始
              </button>
            </>
          )}
          {panel === 'reset' && (
            <>
              <p>将清除这台设备上的猫咪、金币和所有关卡进度。确定要从第一天开始吗？</p>
              <div className="choice-row">
                <button className="primary" onClick={hide}>
                  继续玩
                </button>
                <button
                  className="soft"
                  onClick={() => {
                    set(start())
                    select(0)
                    celebrate(0)
                    say('')
                    hide()
                  }}
                >
                  确认清除
                </button>
              </div>
            </>
          )}
          {panel === 'help' && (
            <>
              <p>每天 09:00 开门，17:00 打烊。看题和换房间不花时间。</p>
              <p>① 点客人接单。在厨房点餐点或把它们拖到盘里，答对问题就能出餐。</p>
              <p>② 把餐盘拖给客人，或点「送餐收钱」。租了露台还能去那里送餐。</p>
              <p>
                ③ 拖毛线球逗猫，点猫碗喂食，每只猫每天能在乐园陪玩一次。忘了喂也有店员帮忙。亲密度到
                3，小费多 1 枚。
              </p>
              <p>④ 进货前看看账本。打烊会扣房租、电费和猫粮，剩下的食材留到明天。</p>
              <p>
                ⑤ 点日期看今天的活动。实现客人的小心愿能多赚 1 枚，熟客多给 2 枚。灯开着也花钱，每亮满 3
                小时多 1 枚电费。
              </p>
              <p>⑥ 每个房间藏着一张贴纸。点上面的爱心，翻开贴纸册看看线索。</p>
              <p>完成今日目标再打烊，就有新猫入住。进度自动保存在这台设备的浏览器中。</p>
              <button className="primary" onClick={hide}>
                知道啦
              </button>
            </>
          )}
          {panel === 'shop' && (
            <>
              <div className="balance">
                <ShoppingBasket />
                食材 {s.stock} 份<Coin>{s.cash}</Coin>
              </div>
              <p>每样餐点用 1 份食材。打烊还要留 {accounts(s).due} 枚。</p>
              {(
                [
                  ['small', 'bread', '小份食材', '3 份，每份 1 枚', 3],
                  ['large', 'cake', '大份食材', '6 份，省 1 枚', 5],
                  ['oven', 'shop', '快速烤箱', '永久快 15 分钟，电费每天加 1', 25],
                ] as const
              ).map(([kind, icon, name, detail, price]) => (
                <button
                  key={kind}
                  className="product"
                  disabled={(kind === 'oven' && s.oven) || s.cash < price || s.clock >= CLOSE}
                  onClick={() => purchase(kind)}
                >
                  <Art id={icon} />
                  <span>
                    {name}
                    <small>{detail}</small>
                  </span>
                  {kind === 'oven' && s.oven ? '已买' : <Coin>{price}</Coin>}
                </button>
              ))}
              <p>食材不够又没钱？去乐园陪玩赚小费，或打烊领取周转金。</p>
            </>
          )}
          {panel === 'garden' && (
            <>
              <Art id="garden" className="preview" />
              <h3>今天多付 5 枚，每单多赚 2 枚</h3>
              <p>
                房租 4 枚，电费 1 枚，打烊时付。餐做好后到露台送餐。每天还能种一次草莓，收获{' '}
                {yieldSize(s)} 份食材！明天可重新决定是否租用。
              </p>
              <Replay words={gardenWords} talk={talk} />
              <button
                className="primary space"
                disabled={s.clock >= CLOSE}
                onClick={() => purchase('garden')}
              >
                租用一天 <ArrowRight />
              </button>
            </>
          )}
          {panel === 'berry' && (
            <>
              <Art id="garden" className="preview" />
              <p>种下草莓后等 1 小时，收获 {yieldSize(s)} 份食材。等待时可以接单或去乐园陪玩。</p>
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
                      ? '种好啦！一小时后回来吧'
                      : '收获了 ' + yieldSize(s) + ' 份食材！',
                  )
                }}
              >
                {d.harvest
                  ? '今天已收获'
                  : d.planted === null
                    ? canFit(s, 60)
                      ? '种下草莓'
                      : '明天再种吧'
                    : s.clock < d.planted + 60
                      ? time(d.planted + 60) + ' 成熟'
                      : '采摘草莓'}
              </button>
            </>
          )}
          {panel === 'goal' && (
            <>
              <div className="hint">
                <b>{event(s).title}</b>　{event(s).info}
              </div>
              <h3>
                {level ? '第 ' + (s.level + 1) + ' 关 · ' + level.name : '自由经营'}　{time(s.clock)} –
                17:00
              </h3>
              {tasks(s).map((t) => (
                <div className="task" key={t.name}>
                  {t.name} {t.goal} {t.unit}
                  <span>{t.value >= t.goal ? <Check /> : t.value + ' / ' + t.goal}</span>
                </div>
              ))}
              {level && (
                <div className="reward">
                  <Art id={'pet' + (s.level + 1)} />
                  <span>
                    过关后，{pets[s.level + 1][0]}会来报到！<small>每天多准备 1 枚猫粮钱</small>
                  </span>
                </div>
              )}
              <p>{done ? '目标完成！可以继续营业，也可以打烊。' : '看题时钟不会走，放心慢慢想。'}</p>
              <div className="choice-row">
                <button className="soft" onClick={() => open('help')}>
                  怎么玩
                </button>
                <button className="primary" onClick={() => (done ? open('close') : hide())}>
                  {done ? '去打烊' : '继续营业'}
                </button>
              </div>
            </>
          )}
          {panel === 'welcome' && (
            <div className="welcome">
              <Art id={'pet' + s.level} />
              <h2>
                {pets[s.level][0]} · {pets[s.level][1]}
              </h2>
              <p>
                {pets[s.level][2]}。现在有 {s.bond.length} 只猫，每天要花 {s.bond.length} 枚猫粮钱。
              </p>
              <p className="hint">
                今天是{event(s).title}！{event(s).info}
              </p>
              <button className="primary" onClick={() => open('goal')}>
                {level ? '看看新目标' : '开启自由经营'} <ArrowRight />
              </button>
            </div>
          )}
          {panel === 'cats' && (
            <>
              <button className="soft" onClick={() => open('album')}>
                <Sparkles size={17} />
                探索贴纸册　{s.secrets.length} / 4
              </button>
              <p>
                已结识 {s.bond.length} / {pets.length} 只猫 · 每日猫粮 {s.bond.length} 枚
              </p>
              <div className="collection">
                {pets.map(([name], id) => (
                  <button
                    key={name}
                    disabled={id >= s.bond.length}
                    onClick={() => {
                      select(id)
                      hide()
                      go('lounge')
                    }}
                  >
                    <Art id={'pet' + id} />
                    <b>{name}</b>
                    <small>{id >= s.bond.length ? '过第 ' + id + ' 关' : '亲密度 ' + s.bond[id]}</small>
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

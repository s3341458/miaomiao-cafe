import { useLanguage } from './language'
import { secrets } from '../game/discovery'
import { useRef, useState, type ReactNode, type PointerEvent } from 'react'
import {
  Lightbulb,
  LightbulbOff,
  MoonStar,
  RotateCcw,
  ShoppingBasket,
  Sprout,
  Stars,
} from 'lucide-react'
import { guests, menu, order, needsSupplies, hasGuest, canPat, type Game } from '../game/cafe'

const artRoot = process.env.NEXT_PUBLIC_ART_VERSION
  ? '/art/' + process.env.NEXT_PUBLIC_ART_VERSION + '/'
  : '/art/'

export function Art({ id, alt = '', className = '' }: { id: string; alt?: string; className?: string }) {
  return <img src={artRoot + id + '.webp'} alt={alt} draggable={false} className={'art ' + className} />
}
export function Coin({ children }: { children: ReactNode }) {
  return (
    <span className="coin">
      <Art id="coin" />
      {children}
    </span>
  )
}
type Point = { x: number; y: number }
type MoveProps = {
  label: string
  pos: Point
  kind: string
  children: ReactNode
  accessory?: ReactNode
  click: () => void
  drop?: (p: Point) => void
}
function Move({ label, pos, kind, children, accessory, click, drop }: MoveProps) {
  const [at, setAt] = useState<Point | null>(null)
  const [held, hold] = useState(false)
  const origin = useRef<{ x: number; y: number; start: Point; drag: boolean } | null>(null)
  function down(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    origin.current = { x: e.clientX, y: e.clientY, start: at ?? pos, drag: false }
    hold(true)
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const o = origin.current
    if (!o || !e.isPrimary) return
    const dx = e.clientX - o.x,
      dy = e.clientY - o.y
    if (!o.drag && Math.hypot(dx, dy) < 5) return
    o.drag = true
    const box = e.currentTarget.closest('.scene')!.getBoundingClientRect()
    setAt({
      x: Math.max(10, Math.min(90, o.start.x + (100 * dx) / box.width)),
      y: Math.max(36, Math.min(97, o.start.y + (100 * dy) / box.height)),
    })
  }
  function up(e: PointerEvent<HTMLButtonElement>) {
    if (!origin.current || !e.isPrimary) return
    hold(false)
    if (origin.current.drag && at) {
      drop?.(at)
      if (kind.includes('dish') || kind.includes('meal')) setAt(null)
    } else click()
    origin.current = null
  }
  const p = at ?? pos
  const className = 'piece ' + kind + (held ? ' held' : '')
  const style = { left: p.x + '%', top: p.y + '%', zIndex: held ? 120 : Math.round(p.y) }
  // Keep the same drag handle mounted when a cat takes off its sticker.
  const hasAccessorySlot = accessory !== undefined
  const handle = (
    <button
      className={hasAccessorySlot ? 'pet-body' : className}
      style={hasAccessorySlot ? undefined : style}
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        hold(false)
        origin.current = null
      }}
      onClick={(e) => {
        if (e.detail === 0) click()
      }}
    >
      {children}
    </button>
  )
  // Keep the two buttons side by side in the DOM so a sticker tap never starts a drag or a pet.
  return hasAccessorySlot ? (
    <div className={className} style={style}>
      {handle}
      {accessory}
    </div>
  ) : (
    handle
  )
}
export function Scene({
  s,
  main,
  pet,
  removeSticker,
  add,
  shop,
  close,
  restart,
  plant,
  active,
  toast,
  celebrate,
  onSelect,
  light,
  secret,
  tip,
  feed,
  clean,
  adopt,
  paidPat,
}: {
  clean: () => void
  adopt: () => void
  paidPat: () => void
  s: Game
  main: () => void
  pet: (id: number) => void
  removeSticker: (id: number) => void
  add: (i: number) => void
  shop: () => void
  close: () => void
  restart: () => void
  plant: () => void
  feed: () => void
  light: () => void
  secret: (i: number) => void
  tip: (msg: string) => void
  active: number
  toast: string
  celebrate: number
  onSelect: (id: number) => void
}) {
  const { en, t, cat } = useLanguage()
  const o = order(s),
    r = s.room,
    inLounge = r === 'lounge',
    customer = (r === 'cafe' || r === 'garden') && hasGuest(s)
  const [chase, setChase] = useState<{ p: Point; turn: number } | null>(null)
  const [guest, setGuest] = useState({ x: r === 'garden' ? 31 : 43, y: 85 })
  const ids = inLounge
    ? Array.from({ length: Math.min(4, s.bond.length) }, (_, idx) => (active + idx) % s.bond.length)
    : s.cats[active]?.health === 'well'
      ? [active]
      : []
  const current = s.cats[active]
  const [rubs, rub] = useState(0)
  const lit = s.lights[r] || r === 'garden'
  const name = t(guests[o.guest])
  const complete = s.phase === 'cooking' && s.tray.length === o.items.length
  const ready = s.phase === 'ready'
  function throwBall(p: Point) {
    if (!current || current.health !== 'well') {
      tip(en ? 'Let your cat rest today.' : '今天让猫咪好好休息吧。')
      return
    }
    if (inLounge && p.x > 59 && p.y < 43) {
      secret(2)
      return
    }
    setChase({ p: { x: Math.min(88, p.x + 7), y: Math.max(60, p.y - 3) }, turn: (chase?.turn ?? 0) + 1 })
    pet(active)
  }
  return (
    <div
      className={
        'scene ' +
        r +
        (inLounge ? ' wing-' + s.extension : '') +
        (!lit ? ' dim' : '') +
        (s.clock >= 15 * 60 ? ' late' : '')
      }
    >
      <img
        key={r}
        className="room-art"
        src={artRoot + (inLounge && s.extension ? 'playground' : r) + '.webp'}
        alt=""
        draggable={false}
        fetchPriority="high"
      />
      <button className="status restart-btn" onClick={restart}>
        <RotateCcw size={17} strokeWidth={2.6} />
        {en ? 'Restart' : '重新开始'}
      </button>
      <div className="shade" />
      {r === 'garden' &&
        s.today.planted !== null &&
        !s.today.harvest &&
        s.clock >= s.today.planted + 60 && <span className="ripe">{en ? 'Ready!' : '成熟啦！'}</span>}
      {r !== 'garden' && (
        <button
          className={'light ' + (lit ? 'lit' : '')}
          aria-label={lit ? (en ? 'Lights off' : '关灯') : en ? 'Lights on' : '开灯'}
          aria-pressed={lit}
          onClick={light}
        >
          {lit ? <Lightbulb /> : <LightbulbOff />}
        </button>
      )}
      <button className="night" onClick={close}>
        <MoonStar size={17} strokeWidth={2.6} />
        {en ? 'Close up' : '打烊'}
      </button>
      {r === 'cafe' && (
        <>
          <button
            className="hot sign"
            aria-label={en ? 'Pat the cat sign' : '摸摸墙上的猫脸'}
            onClick={() => {
              rub(rubs + 1)
              if (rubs >= 2) {
                secret(0)
                rub(0)
              } else tip(rubs === 0 ? (en ? 'Meow?' : '喵？') : en ? 'Meow meow!' : '喵喵！')
            }}
          />
          <button
            className="host-name"
            onClick={() =>
              tip(
                en
                  ? 'Hi, I’m Xiao Zhi! Tap a guest to help them.'
                  : '我是招待员小之，点客人就能招待啦！',
              )
            }
          >
            {en ? 'Xiao Zhi' : '小之'}
          </button>
          <button
            className="hot counter"
            aria-label={en ? 'Tap the till' : '点击收银台接单'}
            onClick={main}
          />
          <button
            className="hot pastries"
            aria-label={en ? 'See the order' : '查看今日订单'}
            onClick={main}
          />
          <i className="steam" />
          <i className="steam two" />
        </>
      )}
      {customer && (
        <Move
          label={
            ready
              ? en
                ? 'Give order to ' + name
                : '把餐交给' + name
              : en
                ? 'Guest ' + name
                : '客人' + name
          }
          pos={guest}
          kind={ready ? 'visitor waiting-meal' : 'visitor'}
          click={main}
          drop={setGuest}
        >
          <span className="bubble">
            {ready ? (
              <span className="guest-tap">{en ? 'Tap me!' : '点我收餐！'}</span>
            ) : (
              o.items.map((n, i) => <Art id={menu[n].id} key={i} />)
            )}
          </span>
          {o.withFriend && (
            <Art id={'guest' + ((o.guest + 1) % guests.length)} className="guest-friend" />
          )}
          <Art id={'guest' + o.guest} className="figure" />
        </Move>
      )}
      {customer && ready && (
        <Move
          pos={{ x: r === 'garden' ? 14 : 23, y: 90 }}
          label={en ? 'Serve the tray' : '把餐盘送给客人'}
          kind="meal"
          click={main}
          drop={(p) => {
            if (Math.abs(p.x - guest.x) < 18 && Math.abs(p.y - guest.y) < 42) main()
            else tip(en ? 'Tap ' + name + ' to serve.' : '点' + name + '就可以送餐啦！')
          }}
        >
          <span className="tray-label">{en ? 'Serve' : '送餐'}</span>
          {o.items.map((n, i) => (
            <Art id={menu[n].id} key={i} />
          ))}
        </Move>
      )}
      {ready && customer && (
        <div className="serve-help" role="status">
          {en ? 'Tap ' + name + ' or drag the tray to them.' : '点' + name + '，或把餐盘拖给客人。'}
        </div>
      )}
      {ready && customer && guest.x > 30 && guest.y > 64 && (
        <svg className={'serve-arrow ' + r} viewBox="0 0 80 60" aria-hidden="true">
          <path
            d="M5 49 Q20 6 63 16 M48 4 L67 16 L50 31"
            stroke="#623824"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M5 49 Q20 6 63 16 M48 4 L67 16 L50 31"
            stroke="#ffdb47"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      )}
      {r !== 'kitchen' &&
        ids.map((id, i) => (
          <Move
            key={id + '-' + (i === 0 ? chase?.turn : '')}
            label={(en ? 'Pet ' : '摸摸') + cat(s.cats[id].id)}
            pos={
              i === 0 && chase
                ? chase.p
                : inLounge
                  ? { x: [39, 61, 17, 81][i], y: [84, 72, 76, 89][i] }
                  : { x: 76, y: 86 }
            }
            kind={
              'kitten ' + (inLounge && ids.length > 2 ? 'tiny ' : '') + (chase && i === 0 ? 'jump' : '')
            }
            accessory={
              s.hats[id] >= 0 && (
                <button
                  className="hat-button"
                  aria-label={
                    en
                      ? 'Remove sticker from ' + cat(s.cats[id].id)
                      : '取下' + cat(s.cats[id].id) + '的贴纸'
                  }
                  onClick={() => removeSticker(id)}
                >
                  <Art id={secrets[s.hats[id]].prize} className="hat" />
                </button>
              )
            }
            click={() => {
              pet(id)
              if (inLounge) onSelect(id)
            }}
          >
            <Art id={'pet' + s.cats[id].id} className="figure" />
            {i === 0 && celebrate > 0 && (
              <span key={celebrate} className="love" aria-hidden="true">
                <Art id="heart" />
              </span>
            )}
          </Move>
        ))}
      {r !== 'kitchen' && current?.health === 'well' && (
        <Move
          label={en ? 'Throw the yarn' : '扔毛线球'}
          pos={{ x: inLounge ? 53 : 62, y: 92 }}
          kind="ball"
          click={() => throwBall({ x: chase && chase.p.x < 50 ? 66 : 22, y: 90 })}
          drop={throwBall}
        >
          <Art id="yarn" />
        </Move>
      )}
      {inLounge && current && !s.today.fed.includes(active) && (
        <Move
          key={'food' + active}
          label={(en ? 'Feed ' : '喂食') + cat(current.id)}
          pos={{ x: 69, y: 97 }}
          kind="bowl"
          click={feed}
          drop={feed}
        >
          <Art id="food" />
        </Move>
      )}
      {inLounge && current?.health === 'well' && (
        <Move
          label={en ? 'Fish toy' : '逗猫小鱼'}
          pos={{ x: 26, y: 92 }}
          kind="ball"
          click={() => throwBall({ x: 26, y: 91 })}
          drop={throwBall}
        >
          <Art id="fish" />
        </Move>
      )}
      {r === 'kitchen' && (
        <>
          <button
            className="hot fridge"
            onClick={() => (lit ? shop() : secret(1))}
            aria-label={en ? 'Open fridge' : '打开冰箱'}
          />
          <button className="pantry" onClick={shop}>
            <ShoppingBasket size={18} />
            {s.pantry ? (en ? 'Shelves' : '厨房货架') : (en ? 'Stock ' : '食材 ') + s.stock}
          </button>
          <button
            className={'tray' + (complete ? ' full' : '')}
            onClick={main}
            aria-label={en ? 'Kitchen tray' : '厨房餐盘'}
          >
            {complete && (
              <span className="tray-next">
                {needsSupplies(s)
                  ? en
                    ? 'Buy supplies'
                    : '补充食材'
                  : en
                    ? 'Finish order →'
                    : '完成配餐 →'}
              </span>
            )}
            {s.tray.length
              ? s.tray.map((n, i) => <Art id={menu[n].id} key={i} />)
              : en
                ? 'Put treats here'
                : '把餐点放在这里'}
          </button>
          {menu.map((item, i) => (
            <Move
              label={(en ? 'Pick ' : '选择') + t(item.name)}
              pos={{ x: 21 + i * 19.4, y: 96 }}
              key={i}
              kind="dish"
              click={() => add(i)}
              drop={(p) => {
                if (p.y < 81) add(i)
              }}
            >
              <Art id={item.id} />
            </Move>
          ))}
        </>
      )}
      {r === 'garden' && (
        <button
          className="hot fountain"
          aria-label={en ? 'Tap the cat fountain' : '摸摸猫咪喷泉'}
          onClick={() =>
            s.today.harvest
              ? secret(3)
              : tip(en ? 'The fountain wants berries!' : '喷泉说，想尝尝新鲜草莓～')
          }
        />
      )}
      {inLounge && current && (
        <button
          className="hot dream"
          aria-label={en ? 'Explore the cat tree' : '探索猫爬架'}
          onClick={() => (chase ? secret(2) : tip(en ? 'Try the ball of yarn!' : '试试红毛线球！'))}
        />
      )}
      {r === 'garden' && (
        <button className="plant" onClick={plant}>
          <Sprout size={18} />
          {en ? 'Berries' : '草莓园'}
        </button>
      )}
      {r === 'cafe' && !current && (
        <button className="adopt-sign" onClick={adopt}>
          <Art id="house" />
          {en ? 'Adopt a cat' : '领养猫咪'} <span>10</span>
          <Art id="coin" />
        </button>
      )}
      {customer && current && canPat(s, active) && (
        <button className="pat-order" onClick={paidPat}>
          {en ? 'Guest pets ' + cat(current.id) : '客人摸摸' + cat(current.id)} ·{' '}
          {en ? '15 min' : '15 分钟'} ＋4
        </button>
      )}
      {inLounge && (
        <button
          className={'litter ' + (s.litter ? 'dirty' : '')}
          aria-label={en ? 'Scoop litter' : '铲猫砂'}
          onClick={clean}
        >
          <Art id="litter" />
          {s.litter > 0 && (
            <>
              <i />
              <span>
                {en ? 'Scoop' : '铲砂'} · {s.litter}
              </span>
            </>
          )}
        </button>
      )}
      {inLounge && current && current.health !== 'well' && (
        <div className="resting">
          {current.health === 'rest' ? (en ? 'Resting' : '休息中') : en ? 'Vet needed' : '需要看诊'}
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <Stars size={20} />
          {toast}
        </div>
      )}
    </div>
  )
}

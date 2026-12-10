import { secrets } from '../game/discovery'
import { useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { Check, Lightbulb, LightbulbOff, MoonStar, ShoppingBasket, Sprout, Stars } from 'lucide-react'
import { guests, menu, order, pets, CLOSE, type Game } from '../game/cafe'

export function Art({ id, alt = '', className = '' }: { id: string; alt?: string; className?: string }) {
  return <img src={'/art/' + id + '.webp'} alt={alt} draggable={false} className={'art ' + className} />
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
  click: () => void
  drop?: (p: Point) => void
}
function Move({ label, pos, kind, children, click, drop }: MoveProps) {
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
    const box = e.currentTarget.parentElement!.getBoundingClientRect()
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
  return (
    <button
      className={'piece ' + kind + (held ? ' held' : '')}
      style={{ left: p.x + '%', top: p.y + '%', zIndex: held ? 120 : Math.round(p.y) }}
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
}
export function Scene({
  s,
  main,
  pet,
  add,
  shop,
  close,
  plant,
  active,
  toast,
  celebrate,
  onSelect,
  light,
  secret,
  tip,
  feed,
}: {
  s: Game
  main: () => void
  pet: (id: number) => void
  add: (i: number) => void
  shop: () => void
  close: () => void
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
  const o = order(s),
    r = s.room,
    inLounge = r === 'lounge',
    customer = r === 'cafe' || r === 'garden'
  const [chase, setChase] = useState<{ p: Point; turn: number } | null>(null)
  const [guest, setGuest] = useState({ x: r === 'garden' ? 31 : 43, y: 85 })
  const ids = inLounge
    ? Array.from({ length: Math.min(4, s.bond.length) }, (_, idx) => (active + idx) % s.bond.length)
    : [active]
  const [rubs, rub] = useState(0)
  const lit = s.lights[r] || r === 'garden'
  const ready = s.phase === 'ready'
  function throwBall(p: Point) {
    if (inLounge && p.x > 59 && p.y < 43) {
      secret(2)
      return
    }
    setChase({ p: { x: Math.min(88, p.x + 7), y: Math.max(60, p.y - 3) }, turn: (chase?.turn ?? 0) + 1 })
    pet(active)
  }
  return (
    <div className={'scene ' + r + (!lit ? ' dim' : '') + (s.clock >= 15 * 60 ? ' late' : '')}>
      <img
        key={r}
        className="room-art"
        src={'/art/' + r + '.webp'}
        alt=""
        draggable={false}
        fetchPriority="high"
      />
      <div className="status">
        <i />
        {s.clock === CLOSE ? '准备打烊' : '营业中'}
      </div>
      <div className="shade" />
      {r === 'garden' &&
        s.today.planted !== null &&
        !s.today.harvest &&
        s.clock >= s.today.planted + 60 && <span className="ripe">成熟啦！</span>}
      {r !== 'garden' && (
        <button
          className={'light ' + (lit ? 'lit' : '')}
          aria-label={lit ? '关灯' : '开灯'}
          aria-pressed={lit}
          onClick={light}
        >
          {lit ? <Lightbulb /> : <LightbulbOff />}
        </button>
      )}
      <button className="night" onClick={close}>
        <MoonStar size={17} strokeWidth={2.6} />
        打烊
      </button>
      {r === 'cafe' && (
        <>
          <button
            className="hot sign"
            aria-label="摸摸墙上的猫脸"
            onClick={() => {
              rub(rubs + 1)
              if (rubs >= 2) {
                secret(0)
                rub(0)
              } else tip(rubs === 0 ? '喵？' : '喵喵！')
            }}
          />
          <button className="hot counter" aria-label="点击收银台接单" onClick={main} />
          <button className="hot pastries" aria-label="查看今日订单" onClick={main} />
          <i className="steam" />
          <i className="steam two" />
        </>
      )}
      {customer && (
        <Move label={'客人' + guests[o.guest]} pos={guest} kind="visitor" click={main} drop={setGuest}>
          <span className="bubble">
            {ready ? (
              <Check size={26} strokeWidth={4} />
            ) : (
              o.items.map((n, i) => <Art id={menu[n].id} key={i} />)
            )}
          </span>
          <Art id={'guest' + o.guest} className="figure" />
        </Move>
      )}
      {customer && ready && (
        <Move
          pos={{ x: r === 'garden' ? 14 : 23, y: 90 }}
          label="把餐盘送给客人"
          kind="meal"
          click={main}
          drop={(p) => {
            if (Math.abs(p.x - guest.x) < 18 && Math.abs(p.y - guest.y) < 30) main()
          }}
        >
          {o.items.map((n, i) => (
            <Art id={menu[n].id} key={i} />
          ))}
        </Move>
      )}
      {r !== 'kitchen' &&
        ids.map((id, i) => (
          <Move
            key={id + '-' + (i === 0 ? chase?.turn : '')}
            label={'摸摸' + pets[id][0]}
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
            click={() => {
              pet(id)
              if (inLounge) onSelect(id)
            }}
          >
            <Art id={'pet' + id} className="figure" />
            {s.hats[id] >= 0 && <Art id={secrets[s.hats[id]].prize} className="hat" />}
            {i === 0 && (
              <span key={celebrate} className={'love ' + (celebrate ? 'burst' : '')}>
                <Art id="heart" />
              </span>
            )}
          </Move>
        ))}
      {r !== 'kitchen' && (
        <Move
          label="扔毛线球"
          pos={{ x: inLounge ? 53 : 62, y: 92 }}
          kind="ball"
          click={() => throwBall({ x: chase && chase.p.x < 50 ? 66 : 22, y: 90 })}
          drop={throwBall}
        >
          <Art id="yarn" />
        </Move>
      )}
      {inLounge && !s.today.fed.includes(active) && (
        <Move
          key={'food' + active}
          label={'喂食' + pets[active][0]}
          pos={{ x: 69, y: 97 }}
          kind="bowl"
          click={feed}
          drop={feed}
        >
          <Art id="food" />
        </Move>
      )}
      {inLounge && (
        <Move
          label="逗猫小鱼"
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
            aria-label="打开冰箱"
          />
          <button className="pantry" onClick={shop}>
            <ShoppingBasket size={18} />
            食材 {s.stock}
          </button>
          <div className="tray">
            {s.tray.length ? s.tray.map((n, i) => <Art id={menu[n].id} key={i} />) : '把餐点放在这里'}
          </div>
          {menu.map((item, i) => (
            <Move
              label={'选择' + item.name}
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
          aria-label="摸摸猫咪喷泉"
          onClick={() => (s.today.harvest ? secret(3) : tip('喷泉说，想尝尝新鲜草莓～'))}
        />
      )}
      {inLounge && (
        <button
          className="hot dream"
          aria-label="看看桥上的小猫"
          onClick={() => (chase ? secret(2) : tip('它在梦里追毛线球呢！'))}
        />
      )}
      {r === 'garden' && (
        <button className="plant" onClick={plant}>
          <Sprout size={18} />
          草莓园
        </button>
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

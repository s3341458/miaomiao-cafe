import { useEffect, useRef, type ReactNode } from 'react'
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  PawPrint,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react'
import {
  accounts,
  eventTip,
  playTip,
  lighting,
  wish,
  describeOrder,
  guests,
  levels,
  menu,
  order,
  passed,
  pets,
  quiz,
  serviceTime,
  tasks,
  time,
  type Game,
  type Pair,
} from '../game/cafe'
import { Art, Coin } from './playroom'

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <article>
        <div className="heading">
          <h2>{title}</h2>
          <button className="circle" onClick={close} aria-label="关闭">
            <X />
          </button>
        </div>
        {children}
      </article>
    </dialog>
  )
}
export function Replay({ words, talk }: { words: Pair; talk: (p: Pair, v: 'zh' | 'en') => void }) {
  return (
    <span className="replay">
      <button aria-label="中文朗读" onClick={() => talk(words, 'zh')}>
        <Volume2 />中
      </button>
      <button aria-label="Read in English" onClick={() => talk(words, 'en')}>
        <Volume2 />
        EN
      </button>
    </span>
  )
}
export function Ticket({
  s,
  main,
  swap,
  reset,
  talk,
  action,
}: {
  s: Game
  main: () => void
  swap: () => void
  reset: () => void
  talk: (p: Pair, v: 'zh' | 'en') => void
  action: string
}) {
  const o = order(s),
    cooking = s.phase === 'cooking'
  return (
    <section className="ticket panel">
      <div className="ticket-title">
        <ClipboardList strokeWidth={2.6} />
        <h2>{cooking ? '准备餐点' : s.phase === 'ready' ? '可以送餐啦' : '客人订单'}</h2>
        <span className="serial">#{String(s.today.served + 1).padStart(2, '0')}</span>
      </div>
      <div className="ticket-body">
        <div className="customer">
          <span className="avatar">
            <Art id={'guest' + o.guest} />
          </span>
          <b>{guests[o.guest]}</b>
          <Replay words={describeOrder(s)} talk={talk} />
        </div>
        <div className="wish">
          <span>
            {wish(s).repeat ? '熟客 · ' : ''}
            {wish(s).text}
          </span>
          <b>
            {eventTip(s) > 0 ? '节日 +2　' : ''}＋{wish(s).bonus} <Art id="coin" />
          </b>
        </div>
        <div className="rows">
          {[...new Set(o.items)].map((i) => {
            const item = menu[i],
              qty = o.items.filter((n) => n === i).length,
              have = s.tray.filter((n) => n === i).length
            return (
              <div className={'item ' + (have === qty ? 'done' : '')} key={i}>
                <Art id={item.id} />
                <b>{item.name}</b>
                <span>×{qty}</span>
                {have === qty ? <Check className="mark" /> : <Coin>{item.price * qty}</Coin>}
              </div>
            )
          })}
        </div>
        {cooking ? (
          <div className="ticket-foot">
            <button onClick={reset}>
              <RotateCcw size={15} />
              重选
            </button>
            <span>
              已选 {s.tray.length} / {o.items.length}
            </span>
          </div>
        ) : (
          <div className="ticket-foot">
            <span>{s.phase === 'ready' ? '把餐盘拖给客人' : `做餐约 ${serviceTime(s)} 分钟`}</span>
            {s.phase === 'waiting' && s.level > 0 && (
              <button onClick={swap}>
                换一单 <ChevronRight size={15} />
              </button>
            )}
          </div>
        )}
        <button className="primary" onClick={main}>
          {action}
          <ArrowRight strokeWidth={3} />
        </button>
      </div>
    </section>
  )
}
export function Goals({ s, show }: { s: Game; show: () => void }) {
  const rows = tasks(s)
  return (
    <button className="panel goals" onClick={show}>
      <div className="goal-title">
        <Art id="star" />
        <h2>今日目标</h2>
        <small>
          {s.level < levels.length ? '第 ' + (s.level + 1) + ' 关' : '自由经营'}{' '}
          <ChevronRight size={16} />
        </small>
      </div>
      {rows.map((t) => (
        <div className="goal" key={t.name}>
          <span>{t.name}</span>
          <b>
            {t.value} / {t.goal}
          </b>
          <div className="meter">
            <div style={{ width: Math.max(0, Math.min(100, (t.value * 100) / t.goal)) + '%' }} />
          </div>
        </div>
      ))}
    </button>
  )
}
function Clock({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 130 130" className="analog" aria-label={time(value)}>
      <circle cx="65" cy="65" r="61" fill="#fffdf5" stroke="#684432" strokeWidth="4" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + i * 6 + ' 65 65)'}
          d={'M65 8 v' + (i % 5 ? 3 : 6)}
          stroke="#815747"
          strokeWidth={i % 5 ? 1 : 2.7}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <text
          key={i}
          x={65 + 42 * Math.sin((i * Math.PI) / 6)}
          y={69 + 42 * Math.cos((i * Math.PI) / 6) * -1}
          fontSize="12"
          fill="#56382d"
          textAnchor="middle"
        >
          {i || 12}
        </text>
      ))}
      <path
        d="M65 65V40"
        stroke="#56382d"
        strokeWidth={6}
        strokeLinecap="round"
        transform={'rotate(' + value * 0.5 + ' 65 65)'}
      />
      <path
        d="M65 65V28"
        stroke="#eb695e"
        strokeWidth={4}
        strokeLinecap="round"
        transform={'rotate(' + value * 6 + ' 65 65)'}
      />
      <circle cx="65" cy="65" r="4" fill="#573427" />
    </svg>
  )
}
export function Challenge({
  s,
  mistakes,
  answer,
  talk,
}: {
  s: Game
  mistakes: number
  answer: (n: number) => void
  talk: (p: Pair, v: 'zh' | 'en') => void
}) {
  const q = quiz(s),
    clock = q.kind === 'clock',
    o = order(s)
  return (
    <div className="quiz">
      {clock ? (
        <Clock value={s.clock} />
      ) : (
        <div className="sum">
          {o.items.map((id, i) => (
            <span key={i}>
              {i > 0 && <b>+</b>}
              <span>
                <Art id={menu[id].id} />
                <Coin>{menu[id].price}</Coin>
              </span>
            </span>
          ))}
        </div>
      )}
      <h3>{q.question[0]}</h3>
      <Replay words={q.question} talk={talk} />
      <div className="choices">
        {q.choices.map((n) => (
          <button
            key={n}
            className={mistakes >= 2 && n === q.answer ? 'correct' : ''}
            onClick={() => answer(n)}
          >
            {clock ? time(n) : <Coin>{n}</Coin>}
          </button>
        ))}
      </div>
      {mistakes > 0 && (
        <p className="hint" role="status">
          {mistakes === 1 ? '再想想，没关系！' : '看绿色提示，再试一次。'}
          {q.hint}
        </p>
      )}
    </div>
  )
}
export function Ledger({
  s,
  closing,
  finish,
  close,
}: {
  s: Game
  closing: boolean
  finish: () => void
  close: () => void
}) {
  const a = accounts(s),
    t = s.today
  return (
    <>
      <div className="ledger">
        <div>
          <span>餐点收入</span>
          <b>+{t.sales}</b>
        </div>
        <div>
          <span>心愿、活动和小费</span>
          <b>+{t.tips}</b>
        </div>
        <div>
          <span>
            采购食材及设备 <small>已付</small>
          </span>
          <b>−{t.supplies + t.equipment}</b>
        </div>
        <div>
          <span>
            房租 <small>大厅 3 ＋ 厨房 1 ＋ 乐园 1{s.garden ? ' ＋ 露台 4' : ''}</small>
          </span>
          <b>−{a.rent}</b>
        </div>
        <div>
          <span>
            电费{' '}
            <small>
              基础 2 ＋ 照明 {lighting(s)}
              {s.garden ? ' ＋ 露台 1' : ''}
              {s.oven ? ' ＋ 烤箱 1' : ''}
            </small>
          </span>
          <b>−{a.power}</b>
        </div>
        <div>
          <span>
            猫粮 <small>{a.food} 只猫，每只 1 枚</small>
          </span>
          <b>−{a.food}</b>
        </div>
        <div className="net">
          <span>
            今日{a.net < 0 ? '亏了' : '净赚'}{' '}
            <small>
              {a.income} − {a.cost}
            </small>
          </span>
          <Coin>{Math.abs(a.net)}</Coin>
        </div>
      </div>
      <p className="usage">
        灯光累计用了 {s.lightMinutes} 分钟。所有灯合计每亮 3 小时收 1 枚，白天可以关灯省电。
      </p>
      <p>
        手上 {s.cash} 枚，打烊再付 {a.due} 枚，剩 {a.closing} 枚。
        {a.closing < 10 ? '猫店长会补到 10 枚，明天再来！' : ''}
      </p>
      {closing ? (
        <>
          <div className="hint">
            {s.phase !== 'waiting' ? '还有没送出的订单，打烊后会取消。' : ''}
            {passed(s)
              ? s.level < levels.length
                ? '目标完成！明天「' + pets[s.level + 1][0] + '」会加入，每天多用 1 枚猫粮钱。'
                : '目标完成，明天继续自由经营！'
              : '目标还没完成，明天可以再挑战这一关。'}
          </div>
          <div className="choice-row">
            <button className="soft" onClick={close}>
              继续营业
            </button>
            <button className="primary" onClick={finish}>
              结账打烊
            </button>
          </div>
        </>
      ) : (
        !!s.history.length && (
          <details>
            <summary>最近 {s.history.length} 天的账单</summary>
            {s.history.map((h) => (
              <p key={h.day}>
                第 {h.day} 天　收入 {h.income}　支出 {h.cost}　结余 {h.net}
              </p>
            ))}
          </details>
        )
      )}
    </>
  )
}
export function CatPanel({
  s,
  id,
  select,
  play,
  pet,
}: {
  s: Game
  id: number
  select: (id: number) => void
  play: () => void
  pet: () => void
}) {
  const done = s.today.visited.includes(id)
  return (
    <section className="panel care">
      <div className="ticket-title">
        <PawPrint />
        <h2>猫咪乐园</h2>
        <span className="serial">
          {id + 1}/{s.bond.length}
        </span>
      </div>
      <div className="catpick">
        <button
          className="circle"
          disabled={s.bond.length === 1}
          onClick={() => select((id + s.bond.length - 1) % s.bond.length)}
          aria-label="上一只"
        >
          <ChevronLeft />
        </button>
        <button onClick={pet}>
          <Art id={'pet' + id} />
        </button>
        <button
          className="circle"
          disabled={s.bond.length === 1}
          onClick={() => select((id + 1) % s.bond.length)}
          aria-label="下一只"
        >
          <ChevronRight />
        </button>
      </div>
      <h2>
        {pets[id][0]} <small>{pets[id][1]}</small>
      </h2>
      <p>{pets[id][2]}</p>
      <div className="bond">
        <Art id="heart" />
        亲密度 {s.bond[id]}　<Art id="food" />
        {s.today.fed.includes(id) ? '吃饱啦' : '每天 1 枚'}
      </div>
      <button className="primary" disabled={done} onClick={play}>
        {done ? '今天陪玩过啦' : `陪玩 30 分钟  ＋${playTip(s, id)}`}
      </button>
    </section>
  )
}

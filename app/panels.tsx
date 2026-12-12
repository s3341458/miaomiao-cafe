import { useLanguage, LanguageButton } from './language'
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
  reserve,
  ingredientNeeds,
  eventTip,
  playTip,
  wish,
  describeOrder,
  guests,
  levels,
  menu,
  order,
  passed,
  pets,
  hasGuest,
  awaitingGuest,
  capacity,
  hungry,
  serviceTime,
  tasks,
  time,
  type Game,
  type Pair,
} from '../game/cafe'
import { BudgetPlan, PrepClock, StockSummary } from './pantry'
import { Art, Coin } from './playroom'

export function Modal({
  title,
  close,
  children,
  locked = false,
}: {
  locked?: boolean
  title: string
  close: () => void
  children: ReactNode
}) {
  const { en } = useLanguage()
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
        if (!locked) close()
      }}
      onClick={(e) => {
        if (!locked && e.target === dialog.current) close()
      }}
    >
      <article>
        <div className="heading">
          <h2>{title}</h2>
          <LanguageButton />
          {!locked && (
            <button className="circle" onClick={close} aria-label={en ? 'Close' : '关闭'}>
              <X />
            </button>
          )}
        </div>
        {children}
      </article>
    </dialog>
  )
}
type Talk = (p: Pair, manual?: boolean) => void
export function Replay({ words, talk }: { words: Pair; talk: Talk }) {
  const { en } = useLanguage()
  return (
    <span className="replay">
      <button aria-label={en ? 'Read aloud' : '朗读'} onClick={() => talk(words, true)}>
        <Volume2 />
        {en ? 'Listen' : '听一听'}
      </button>
    </span>
  )
}
export function Ticket({
  s,
  main,
  swap,
  shop,
  reset,
  talk,
  action,
}: {
  s: Game
  main: () => void
  shop: () => void
  swap: () => void
  reset: () => void
  talk: Talk
  action: string
}) {
  const { en, t } = useLanguage()
  const o = order(s),
    cooking = s.phase === 'cooking'
  if (awaitingGuest(s))
    return (
      <section className="panel slow next-arrival">
        <Art id={'guest' + o.guest} />
        <h2>
          {en ? 'Next guest' : '下一位客人'} · {time(s.nextArrival)}
        </h2>
        <p>
          {en
            ? 'Someone is on the way. You can feed the cats or stock up.'
            : '客人正在路上，趁现在喂喂猫、补补货吧。'}
        </p>
        <button className="primary" onClick={main}>
          {en ? 'Skip the wait' : '等下一位'} <ArrowRight />
        </button>
      </section>
    )
  if (!hasGuest(s))
    return (
      <section className="panel slow">
        <Art id="shop" />
        <h2>{en ? 'Closing time' : '到打烊时间啦'}</h2>
        <p>
          {en
            ? 'It’s 17:00. Settle today’s bills to open again tomorrow.'
            : '现在是 17:00，结清今天的账单，明天再开门吧。'}
        </p>
        <button className="primary" onClick={main}>
          {en ? 'Review bills' : '查看账单'}
        </button>
      </section>
    )
  return (
    <section className="ticket panel">
      <div className="ticket-title">
        <ClipboardList strokeWidth={2.6} />
        <h2>
          {cooking
            ? en
              ? 'Make treats'
              : '准备餐点'
            : s.phase === 'ready'
              ? en
                ? 'Ready to serve!'
                : '可以送餐啦'
              : en
                ? 'Guest order'
                : '客人订单'}
        </h2>
        <span className="serial">
          {o.withFriend ? (en ? '2 guests' : '两位客人') : '#' + (s.today.served + 1)}
        </span>
      </div>
      <div className="ticket-body">
        <div className="customer">
          <span className="avatar">
            <Art id={'guest' + o.guest} />
          </span>
          <b>{t(guests[o.guest])}</b>
          <Replay words={describeOrder(s)} talk={talk} />
        </div>
        <div className="wish">
          <span>
            {wish(s).repeat ? (en ? 'Regular · ' : '熟客 · ') : ''}
            {t(wish(s).text)}
          </span>
          <b>
            {eventTip(s) > 0 ? (en ? 'Bonus +2  ' : '节日 +2　') : ''}＋{wish(s).bonus} <Art id="coin" />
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
                <b>{t(item.name)}</b>
                <span>×{qty}</span>
                {have === qty ? <Check className="mark" /> : <Coin>{item.price * qty}</Coin>}
              </div>
            )
          })}
        </div>
        {s.pantry && s.phase !== 'ready' && (
          <>
            <PrepClock s={s} />
            <button className="order-stock" onClick={shop}>
              {en ? 'Check ingredients' : '查看用料'} ·{' '}
              {ingredientNeeds(s).shortage
                ? (en ? 'Short ' : '缺 ') + ingredientNeeds(s).shortage
                : en
                  ? 'In stock'
                  : '已备齐'}{' '}
              →
            </button>
          </>
        )}
        {cooking ? (
          <div className="ticket-foot">
            <button onClick={reset}>
              <RotateCcw size={15} />
              {en ? 'Clear' : '重选'}
            </button>
            <span>
              {en ? 'On tray' : '已选'} {s.tray.length} / {o.items.length}
            </span>
          </div>
        ) : (
          <div className="ticket-foot">
            <span>
              {s.phase === 'ready'
                ? s.room === 'kitchen'
                  ? en
                    ? 'Ready for pickup'
                    : '餐点已做好'
                  : en
                    ? 'Tap the guest to get paid'
                    : '点客人，送餐收钱'
                : en
                  ? 'Ready ' + time(s.clock + serviceTime(s))
                  : time(s.clock + serviceTime(s)) + ' 做好'}
            </span>
            {s.phase === 'waiting' &&
              s.level > 0 &&
              !(s.pantry && s.clock >= 960 && order({ ...s, ticket: 0 }).items.length === 1) && (
                <button onClick={swap}>
                  {s.pantry && s.clock >= 960
                    ? s.ticket === 0
                      ? en
                        ? 'Quick latte'
                        : '快单拿铁'
                      : en
                        ? 'Full order'
                        : '原订单'
                    : en
                      ? 'Swap'
                      : '换一单'}{' '}
                  <ChevronRight size={15} />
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
  const { en, t: label } = useLanguage()
  const rows = tasks(s)
  return (
    <button className="panel goals" onClick={show}>
      <div className="goal-title">
        <Art id="star" />
        <h2>{en ? 'Daily goals' : '今日目标'}</h2>
        <small>
          {s.level < levels.length
            ? en
              ? 'Level ' + (s.level + 1)
              : '第 ' + (s.level + 1) + ' 关'
            : en
              ? 'Free play'
              : '自由经营'}{' '}
          <ChevronRight size={16} />
        </small>
      </div>
      {rows.map((t) => (
        <div className="goal" key={t.name}>
          <span>{t.goal === 0 ? (en ? 'Profit today' : '今日净赚') : label(t.name)}</span>
          <b>
            {t.goal === 0 ? (
              <span className={t.value < 0 ? 'negative' : 'positive'}>
                {t.value >= 0 ? '+' : ''}
                {t.value}
              </span>
            ) : (
              t.value + ' / ' + t.goal
            )}
          </b>
          {t.goal > 0 && (
            <div className="meter">
              <div style={{ width: Math.max(0, Math.min(100, (t.value * 100) / t.goal)) + '%' }} />
            </div>
          )}
        </div>
      ))}
    </button>
  )
}
export function Clock({ value }: { value: number }) {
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
export function Ledger({
  s,
  budget,
  closing,
  finish,
  close,
}: {
  s: Game
  budget: (amount: number) => void
  closing: boolean
  finish: () => void
  close: () => void
}) {
  const { en, cat } = useLanguage()
  const a = accounts(s),
    d = s.today
  const rows: [string, number][] = [
    [en ? 'Food and drinks' : '餐点收入', d.sales],
    [en ? 'Guest cat visits' : '顾客摸猫', d.patIncome],
    [en ? 'Tips and playtime' : '小费与陪玩', d.tips],
    [en ? 'Ingredients' : '食材', -d.supplies],
    [en ? 'Equipment and expansion' : '设备与扩建', -d.equipment - d.building],
    [en ? 'Adoption' : '领养', -d.adoptions],
    [en ? 'Vet care' : '看诊与疫苗', -d.vet],
    [en ? 'Extra change lost' : '多找零损失', -d.shortfall],
    [en ? 'Cat food' : '猫粮', -d.catFood - a.food],
    [en ? 'Rent' : '房租', -a.rent],
    [en ? 'Power' : '电费', -a.power],
  ]
  return (
    <>
      {s.pantry && (
        <>
          <BudgetPlan s={s} update={budget} />
          <p className="hint">
            {en ? 'Morning plan' : '开门预算'} {s.pantry.openingBudget ?? s.pantry.budget} ·{' '}
            {en ? 'Actually spent' : '实际进货'} {d.supplies} ·{' '}
            {d.supplies > (s.pantry.openingBudget ?? s.pantry.budget)
              ? en
                ? 'Over by '
                : '超出 '
              : en
                ? 'Left over '
                : '节余 '}
            {Math.abs(d.supplies - (s.pantry.openingBudget ?? s.pantry.budget))}
          </p>
          <StockSummary s={s} />
          <p>
            {en ? 'Cooking' : '制作'} {d.cookMinutes} {en ? 'min' : '分钟'} · {d.served}{' '}
            {en ? 'tables' : '桌'} · {d.served + d.friends} {en ? 'guests' : '位客人'}
          </p>
        </>
      )}
      <div className="ledger">
        {rows
          .filter(([_, value], i) => value !== 0 || i === 0 || i === 8)
          .map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <b>
                {value > 0 ? '+' : ''}
                {value}
              </b>
            </div>
          ))}
        <div className={a.net < 0 ? 'net negative' : 'net'}>
          <span>
            {en ? (a.net < 0 ? 'Loss' : 'Profit') : a.net < 0 ? '今天亏了' : '今天净赚'}{' '}
            <small>
              {a.income} − {a.cost}
            </small>
          </span>
          <Coin>{Math.abs(a.net)}</Coin>
        </div>
      </div>
      <p className="hint">
        {a.net < 0
          ? (en
              ? 'Earn ' + -a.net + ' more to break even today. '
              : '今天再赚 ' + -a.net + ' 枚就能保本。') +
            (hasGuest(s) || awaitingGuest(s)
              ? en
                ? 'The next order pays ' + order(s).price + ' before tips.'
                : '下一单餐费有 ' + order(s).price + ' 枚，小费另算。'
              : en
                ? 'Try saving on lights or garden rent tomorrow.'
                : '明天试试关掉空房的灯，或省下露台租金。')
          : en
            ? 'Costs covered! Set aside ' +
              reserve(s) +
              ' coins for rent, basic power and cat food tomorrow.'
            : '今天保本啦！给明天的房租、基础电费和猫粮留 ' + reserve(s) + ' 枚吧。'}
      </p>
      <p className="usage">
        {en
          ? 'Rent starts at 5, plus 1 per expansion and 4 for the garden. Power starts at 2. Count all lights together. Every 3 hours adds 1 coin.'
          : '基础房租 5 枚，每次扩建加 1，露台加 4。基础电费 2 枚，所有灯合计每亮 3 小时多花 1 枚。'}
      </p>
      {s.debt > 0 && (
        <p>
          {en ? 'Unpaid balance included in bills' : '待付款包含欠款'}　{s.debt}
        </p>
      )}
      {hungry(s) > 0 && (
        <p className="hint">
          {en
            ? 'At closing, feed ' +
              hungry(s) +
              ' cats using your stock and buy ' +
              a.food +
              ' more bowls.'
            : '打烊时给 ' + hungry(s) + ' 只猫喂食，先用库存，还要买 ' + a.food + ' 份猫粮。'}
        </p>
      )}
      {s.cats.some((c) => c.health === 'sick' || c.health === 'medicine') && (
        <p className="negative">
          {en
            ? 'A cat needs help. Go to the Cat Room and tap Vet.'
            : '有猫咪不舒服，去猫咪乐园点“看诊”吧。'}
        </p>
      )}
      {s.litter > 0 && (
        <p>
          {en ? 'The litter needs a scoop in the Cat Room.' : '猫砂盆该清理啦，记得去猫咪乐园铲砂。'}
        </p>
      )}
      <p>
        {en
          ? 'Cash ' + s.cash + ' − bills ' + a.due + ' = ' + a.closing
          : '现金 ' + s.cash + ' − 待付 ' + a.due + ' = ' + a.closing}
      </p>
      {a.closing < 0 && (
        <p>
          {en
            ? 'Earn ' + -a.closing + ' more to cover bills. Any unpaid coins carry over.'
            : '再赚 ' + -a.closing + ' 枚就够付账了。欠款会带到明天。'}
        </p>
      )}
      {closing ? (
        <>
          <div className="hint">
            {s.phase !== 'waiting'
              ? en
                ? 'Your unfinished order will be cancelled. '
                : '打烊会取消未完成的订单。'
              : ''}
            {passed(s)
              ? s.level < levels.length
                ? en
                  ? 'Goals met! Unlock ' + cat(s.level + 1) + ' for adoption tomorrow.'
                  : '目标完成！明天可以领养' + cat(s.level + 1) + '了。'
                : en
                  ? 'Goals met!'
                  : '目标完成！'
              : en
                ? 'Keep going or try this level tomorrow.'
                : '今天还没达标，明天可以再挑战。'}
          </div>
          <div className="choice-row">
            <button className="soft" onClick={close}>
              {en ? 'Go back' : '继续营业'}
            </button>
            <button className="primary" onClick={finish}>
              {hungry(s)
                ? en
                  ? 'Feed, pay & close'
                  : '喂猫并结账打烊'
                : en
                  ? 'Pay & close'
                  : '结账打烊'}
            </button>
          </div>
        </>
      ) : (
        !!s.history.length && (
          <details>
            <summary>{en ? 'Past days' : '往日账单'}</summary>
            {s.history.map((h) => (
              <p key={h.day}>
                {en
                  ? 'Day ' + h.day + ' · In ' + h.income + ' · Out ' + h.cost + ' · Net ' + h.net
                  : '第 ' + h.day + ' 天　收入 ' + h.income + '　支出 ' + h.cost + '　结余 ' + h.net}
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
  adopt,
  vet,
  food,
  feed,
  go,
}: {
  s: Game
  id: number
  select: (id: number) => void
  play: () => void
  pet: () => void
  adopt: () => void
  vet: () => void
  food: () => void
  feed: () => void
  go: () => void
}) {
  const { en, t, cat } = useLanguage()
  const c = s.cats[id],
    fed = s.today.fed.includes(id),
    played = s.today.visited.includes(id)
  if (!c)
    return (
      <section className="panel slow">
        <Art id="house" />
        <h2>{en ? 'Your first cat' : '第一只猫咪'}</h2>
        <p>
          {en
            ? 'Adoption costs 10 coins. Save a coin for food each day!'
            : '领养需要 10 枚金币，记得每天留 1 枚买猫粮！'}
        </p>
        <button className="primary" onClick={s.cash < 10 ? go : adopt}>
          {s.cash < 10 ? (en ? 'Earn coins' : '去赚钱') : en ? 'Adopt a cat' : '领养猫咪'}
        </button>
        <button className="soft" onClick={adopt}>
          {en ? 'Meet the cats' : '看看可领养的猫'}
        </button>
      </section>
    )
  const unwell = c.health !== 'well'
  return (
    <section className="panel care">
      <div className="ticket-title">
        <PawPrint />
        <h2>{en ? 'Cat Room' : '猫咪乐园'}</h2>
        <span className="serial">
          {s.cats.length}/{capacity[s.extension]}
        </span>
      </div>
      <div className="catpick">
        <button
          className="circle"
          disabled={s.cats.length === 1}
          onClick={() => select((id + s.cats.length - 1) % s.cats.length)}
          aria-label={en ? 'Previous cat' : '上一只'}
        >
          <ChevronLeft />
        </button>
        <button onClick={pet}>
          <Art id={'pet' + c.id} />
        </button>
        <button
          className="circle"
          disabled={s.cats.length === 1}
          onClick={() => select((id + 1) % s.cats.length)}
          aria-label={en ? 'Next cat' : '下一只'}
        >
          <ChevronRight />
        </button>
      </div>
      <h2>
        {cat(c.id)} <small>♥ {s.bond[id]}</small>
      </h2>
      <p>
        {unwell
          ? c.health === 'rest'
            ? en
              ? 'Resting today'
              : '今天休息'
            : en
              ? 'Needs the vet'
              : '需要看兽医'
          : fed
            ? t(pets[c.id][2])
            : en
              ? 'Hungry · 1 bowl a day'
              : '肚子饿啦 · 每天 1 份猫粮'}
      </p>
      <div className="pet-actions">
        <button onClick={food}>
          {en ? 'Food' : '猫粮'} {s.food}
        </button>
        <button onClick={vet}>
          {en ? 'Vet' : '看诊'}
          {!c.vaccinated || unwell ? ' !' : ' ✓'}
        </button>
        <button onClick={adopt}>{en ? 'Adopt & grow' : '领养扩建'}</button>
      </div>
      <button
        className="primary"
        disabled={fed && (played || c.health === 'rest')}
        onClick={!fed ? feed : play}
      >
        {!fed
          ? s.food
            ? en
              ? 'Feed'
              : '喂食'
            : en
              ? 'Buy food'
              : '购买猫粮'
          : played
            ? en
              ? 'Played today'
              : '今天玩过啦'
            : unwell
              ? en
                ? 'Vet clinic'
                : '兽医诊室'
              : s.litter >= 3
                ? en
                  ? 'Clean litter'
                  : '清理猫砂'
                : (en ? 'Play 30 min +' : '陪玩 30 分钟 ＋') + playTip(s, id)}
      </button>
    </section>
  )
}

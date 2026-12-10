import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Heart, RotateCcw, Stethoscope, Undo2, Users } from 'lucide-react'
import {
  accounts,
  adopt,
  adoptionFee,
  available,
  buildingPrices,
  buyFood,
  capacity,
  changeTotal,
  expand,
  foodNeeded,
  guests,
  order,
  pets,
  vetVisit,
  type Game,
  type Payment,
} from '../game/cafe'
import { useLanguage } from './language'
import { Art, Coin } from './playroom'
import { Replay } from './panels'
import type { Pair } from '../game/cafe'

export function Cashier({
  s,
  update,
  send,
}: {
  s: Game
  update: (p: Payment) => void
  send: () => void
}) {
  const { en, t } = useLanguage()
  const p = s.payment!
  const { price, guest } = order(s)
  const given = changeTotal(p)
  const reaction = p.reaction
  return (
    <div className="cashier">
      <div className={'payer ' + reaction}>
        <Art id={'guest' + guest} />
        <div>
          <b>{t(guests[guest])}</b>
          <p aria-live="polite">
            {reaction === 'angry'
              ? en
                ? 'Hey! That’s not enough change. Please add the rest!'
                : '哎！少找给我了，请把差的补上！'
              : reaction === 'honest'
                ? en
                  ? 'Oops, you gave me too much! Take some back.'
                  : '你多找给我啦！拿回去一点吧。'
                : en
                  ? 'Here you go!'
                  : '给你钱，谢谢！'}
          </p>
        </div>
      </div>
      <div className="till-totals">
        <div>
          {en ? 'Bill' : '账单'}
          <Coin>{price}</Coin>
        </div>
        <div>
          {en ? 'Paid' : '客人给了'}
          <Coin>{p.paid}</Coin>
        </div>
      </div>
      {(p.upset || reaction === 'honest') && (
        <p className="hint">
          {en ? 'After this change, the shop keeps ' : '这样找零，店里实际收到 '}
          {p.paid - given}
          {en ? ' coins. Check the bill.' : ' 枚。和账单对一对吧。'}
        </p>
      )}
      <div className="hand">
        <b>
          {en ? 'Change tray' : '找零盘'} <Coin>{given}</Coin>
        </b>
        <button
          aria-label={en ? 'Undo coin' : '撤回一枚'}
          disabled={!given}
          onClick={() => update({ ...p, coins: p.coins.slice(0, -1), reaction: 'waiting' })}
        >
          <Undo2 />
        </button>
        <button
          aria-label={en ? 'Clear tray' : '清空找零盘'}
          disabled={!given}
          onClick={() => update({ ...p, coins: [], reaction: 'waiting' })}
        >
          <RotateCcw />
        </button>
      </div>
      <div className="coin-tray">
        {p.coins.length ? (
          p.coins.map((n, i) => (
            <button
              key={i}
              onClick={() =>
                update({ ...p, coins: p.coins.filter((_, j) => i !== j), reaction: 'waiting' })
              }
            >
              {n}
            </button>
          ))
        ) : (
          <span>{en ? 'Tap coins below to give change' : '点下面的硬币放进找零盘'}</span>
        )}
      </div>
      <div className="cash-drawer">
        {[1, 2, 5, 10].map((n) => (
          <button
            key={n}
            aria-label={(en ? 'Add coin ' : '放入硬币 ') + n}
            disabled={given + n > p.paid}
            onClick={() => update({ ...p, coins: [...p.coins, n], reaction: 'waiting' })}
          >
            <b>{n}</b>
          </button>
        ))}
      </div>
      <button className="primary" onClick={send}>
        {given ? (en ? 'Give change' : '把零钱交给客人') : en ? 'No change' : '不用找零'}
        <ArrowRight />
      </button>
    </div>
  )
}

export function Budget({ s, next }: { s: Game; next: Game }) {
  const { en } = useLanguage()
  const { closing, due } = accounts(next)
  return (
    <div className={'budget ' + (closing < 0 ? 'low' : '')}>
      <span>
        {en ? 'Cash' : '现有'} {s.cash} → {next.cash}
      </span>
      <span>
        {en ? 'Bills' : '待付'} {due}
      </span>
      <b>
        {closing < 0
          ? en
            ? 'Need ' + -closing + ' more'
            : '还差 ' + -closing + ' 枚'
          : en
            ? 'Left ' + closing
            : '剩 ' + closing + ' 枚'}
      </b>
    </div>
  )
}

type ManageProps = { s: Game; apply: (next: Game, msg: string) => void }
export function Adoption({ s, apply, select }: { select: (i: number) => void } & ManageProps) {
  const { en, cat, t } = useLanguage()
  const [pick, pickCat] = useState<number | null>(null)
  const slots = capacity[s.extension],
    full = s.cats.length >= slots
  const next = pick === null ? expand(s) : adopt(s, pick)
  const choice = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (pick !== null) choice.current?.scrollIntoView({ block: 'nearest' })
  }, [pick])
  return (
    <>
      <div className="balance">
        <Users size={20} />
        {en ? 'Cats' : '猫咪'} {s.cats.length}/{slots}
        <Coin>{s.cash}</Coin>
      </div>
      <p>
        {en
          ? 'Each fed, healthy cat can bring a friend along on 2 orders a day. Save 1 bowl per cat.'
          : '每只健康、吃饱的猫每天能让两桌客人各多带一位朋友。每只猫每天吃 1 份猫粮。'}
      </p>
      {full && slots < pets.length && (
        <div className="upgrade">
          <Art id="playground" className="preview" />
          <h3>
            {en ? 'Expand the cat room' : '扩建猫咪乐园'}　{slots} → {capacity[s.extension + 1]}
          </h3>
          <p>
            {en
              ? 'Adds space for more cats. Rent goes up by 1 coin a day.'
              : '可以住进更多猫猫，每天房租多 1 枚。'}
          </p>
          {next !== s && <Budget s={s} next={next} />}
          <button
            className="primary"
            disabled={next === s}
            onClick={() => apply(next, en ? 'New space ready!' : '扩建完成！')}
          >
            {en ? 'Expand' : '扩建'} <Coin>{buildingPrices[s.extension]}</Coin>
          </button>
        </div>
      )}
      {pick !== null && !full && (
        <div ref={choice} className="upgrade">
          <h3>
            {en ? 'Adopt ' + cat(pick) : '领养' + cat(pick)}　<Coin>{adoptionFee(pick)}</Coin>
          </h3>
          <p>{t(pets[pick][2])}</p>
          {next === s ? (
            <p>
              {en
                ? 'Serve more guests to earn ' + (adoptionFee(pick) - s.cash) + ' more coins.'
                : '再赚 ' + (adoptionFee(pick) - s.cash) + ' 枚就可以带它回家啦。'}
            </p>
          ) : (
            <Budget s={s} next={next} />
          )}
          <button
            className="primary"
            disabled={next === s}
            onClick={() => {
              select(s.cats.length)
              apply(next, en ? 'Welcome, ' + cat(pick) + '!' : '欢迎' + cat(pick) + '！')
            }}
          >
            {en ? 'Bring home' : '带回家'}
            <Heart size={18} />
          </button>
        </div>
      )}
      <div className="collection">
        {pets.map((_, id) => {
          const slot = s.cats.findIndex((c) => c.id === id),
            owned = slot >= 0,
            locked = id >= available(s)
          return (
            <button
              className={pick === id ? 'chosen' : ''}
              key={id}
              disabled={!owned && (locked || full)}
              onClick={() => {
                if (owned) {
                  select(slot)
                  apply({ ...s, room: 'lounge' }, cat(id))
                } else pickCat(id)
              }}
            >
              <Art id={'pet' + id} />
              <b>{cat(id)}</b>
              <small>
                {owned ? (
                  en ? (
                    'At home'
                  ) : (
                    '已领养'
                  )
                ) : locked ? (
                  en ? (
                    'Win level ' + id
                  ) : (
                    '过第 ' + id + ' 关'
                  )
                ) : full ? (
                  en ? (
                    'Expand first'
                  ) : (
                    '先扩建'
                  )
                ) : (
                  <Coin>{adoptionFee(id)}</Coin>
                )}
              </small>
            </button>
          )
        })}
      </div>
    </>
  )
}

export function FoodShop({ s, apply }: ManageProps) {
  const { en } = useLanguage()
  const [count, amount] = useState(Math.max(1, foodNeeded(s)))
  const next = buyFood(s, count)
  return (
    <div className="foodshop">
      <Art id="food" />
      <h3>{en ? 'Cat food · 1 coin per bowl' : '猫粮 · 每份 1 枚'}</h3>
      <p>
        {en ? 'Bowls in stock' : '猫粮库存'} {s.food}　{en ? 'Still needed today' : '今天还缺'}{' '}
        {foodNeeded(s)}
      </p>
      <div className="amount">
        <button className="circle" disabled={count <= 1} onClick={() => amount(count - 1)}>
          −
        </button>
        <b>{count}</b>
        <button className="circle" disabled={count >= 24} onClick={() => amount(count + 1)}>
          +
        </button>
      </div>
      {next === s ? (
        <p>{en ? 'Serve a guest to earn more coins.' : '先去招待客人赚金币吧。'}</p>
      ) : (
        <Budget s={s} next={next} />
      )}
      <button
        className="primary"
        disabled={s === next}
        onClick={() => apply(next, en ? 'Food +' + count : '猫粮 ＋' + count)}
      >
        {en ? 'Buy food' : '购买猫粮'}
        <Coin>{count}</Coin>
      </button>
    </div>
  )
}

export function Vet({
  s,
  slot,
  apply,
  talk,
}: ManageProps & { slot: number; talk: (p: Pair, manual?: boolean) => void }) {
  const { en, cat } = useLanguage()
  const c = s.cats[slot],
    next = vetVisit(s, slot)
  const words: Pair =
    c.health === 'sick'
      ? ['猫咪不舒服，先带它去看兽医。', 'My cat feels sick. Let’s visit the vet.']
      : c.health === 'medicine'
        ? ['按照兽医的安排给猫咪吃药。', 'The vet has prescribed medicine for my cat.']
        : c.health === 'rest'
          ? ['今天让猫咪好好休息。', 'My cat needs to rest today.']
          : c.vaccinated
            ? ['疫苗已接种。', 'My cat has had a vaccination.']
            : [
                '带健康的猫咪去兽医那里接种疫苗。',
                'Let’s take our healthy cat to the vet for a vaccination.',
              ]
  return (
    <div className="vet">
      <div className="clinic">
        <Art id="vet" className="preview" />
        <Art id={'pet' + c.id} />
      </div>
      <div className="setting">
        <Stethoscope />
        <b>{cat(c.id)}</b>
        <Replay words={words} talk={talk} />
      </div>
      <p>{words[en ? 1 : 0]}</p>
      {c.health === 'rest' || (c.health === 'well' && c.vaccinated) ? (
        <div className="balance">
          <Check />
          {c.health === 'rest' ? (en ? 'Back tomorrow' : '明天再来玩') : en ? 'Vaccinated' : '已接种'}
        </div>
      ) : (
        <>
          {next !== s ? (
            <Budget s={s} next={next} />
          ) : (
            <p>{en ? 'Earn a few more coins first.' : '先去赚些金币吧。'}</p>
          )}
          <button
            className="primary"
            disabled={next === s}
            onClick={() => apply(next, c.health === 'sick' ? '' : en ? 'Care complete!' : '照顾好啦！')}
          >
            {c.health === 'medicine'
              ? en
                ? 'Give prescribed medicine'
                : '按医嘱喂药'
              : c.health === 'sick'
                ? en
                  ? 'Visit the vet'
                  : '看兽医'
                : en
                  ? 'Get vaccinated'
                  : '请兽医接种疫苗'}
            {c.health !== 'medicine' && <Coin>{c.health === 'sick' ? 3 : 2}</Coin>}
          </button>
        </>
      )}
    </div>
  )
}

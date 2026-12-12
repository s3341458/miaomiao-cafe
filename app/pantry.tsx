import { useState } from 'react'
import {
  accounts,
  CLOSE,
  ingredientNeeds,
  hasGuest,
  menu,
  OPEN,
  order,
  purchaseIngredients,
  serviceTime,
  time,
  type Game,
  type IngredientPurchase,
} from '../game/cafe'
import { ingredientIds, ingredients, recipes, type Ingredient } from '../game/ingredients'
import { useLanguage } from './language'

export function PrepClock({ s }: { s: Game }) {
  const { en } = useLanguage()
  const minutes = serviceTime(s)
  return (
    <div className="prep-clock">
      <div>
        <b>{time(s.clock)}</b>
        <span>
          {en ? 'Make' : '制作'} · {minutes} {en ? 'min' : '分钟'}
        </span>
        <b>{time(s.clock + minutes)}</b>
      </div>
      <div className="prep-track" aria-hidden="true">
        <i
          style={{
            left: ((s.clock - OPEN) / (CLOSE - OPEN)) * 100 + '%',
            width: (minutes / (CLOSE - OPEN)) * 100 + '%',
          }}
        />
      </div>
      <small>
        09:00 <span>{en ? 'Closing' : '打烊'} 17:00</span>
      </small>
    </div>
  )
}

export function BudgetPlan({ s, update }: { s: Game; update: (amount: number) => void }) {
  const { en } = useLanguage()
  const pantry = s.pantry!
  const [amount, edit] = useState(pantry.budget)
  const bill = accounts(s)
  return (
    <section className="plan-card">
      <h3>{en ? 'My shopping budget' : '我的进货预算'}</h3>
      <div className="plan-balances">
        <span>
          {en ? 'Cash' : '手里有'}
          <b>{s.cash}</b>
        </span>
        <span>
          {en ? 'Bills to save for' : '留给账单'}
          <b>{bill.due}</b>
        </span>
        <span>
          {en ? 'Free to spend' : '可以安排'}
          <b>{Math.max(0, bill.closing)}</b>
        </span>
      </div>
      <div className="plan-edit">
        <button
          className="soft"
          aria-label={en ? 'Decrease budget' : '减少预算'}
          disabled={!amount}
          onClick={() => edit(Math.max(0, amount - 1))}
        >
          −
        </button>
        <label>
          {en ? 'Budget' : '预算'}{' '}
          <input
            aria-label={en ? 'Daily budget' : '今日预算'}
            type="number"
            min="0"
            step="1"
            value={amount}
            onChange={(e) => {
              const n = Number(e.target.value)
              if (Number.isSafeInteger(n) && n >= 0) edit(n)
            }}
          />
        </label>
        <button
          className="soft"
          aria-label={en ? 'Increase budget' : '增加预算'}
          onClick={() => edit(amount + 1)}
        >
          ＋
        </button>
        <button
          className="soft"
          disabled={pantry.openingBudget !== null && amount === pantry.budget}
          onClick={() => update(amount)}
        >
          {en ? 'Set budget' : '定好预算'}
        </button>
      </div>
      <small>
        {en ? 'Morning plan' : '开门计划'} {pantry.openingBudget ?? pantry.budget} ·{' '}
        {en ? 'Spent' : '已进货'} {s.today.supplies} · {en ? 'Budget left' : '预算剩余'}{' '}
        {pantry.budget - s.today.supplies}
      </small>
    </section>
  )
}

export function StockSummary({ s }: { s: Game }) {
  const { en } = useLanguage()
  return (
    <div className="shelf-summary">
      {ingredientIds.map((id) => (
        <span key={id}>
          {ingredients[id].icon} {en ? ingredients[id].en : ingredients[id].zh}{' '}
          <b>{s.pantry!.shelves[id]}</b>
        </span>
      ))}
      {s.stock > 0 && (
        <span>
          📦 {en ? 'Meal kits' : '材料包'} <b>{s.stock}</b>
        </span>
      )}
    </div>
  )
}

export function IngredientShop({
  s,
  buy,
  budget,
  back,
}: {
  s: Game
  buy: (p: IngredientPurchase) => void
  budget: (amount: number) => void
  back: () => void
}) {
  const { en, t } = useLanguage()
  const pantry = s.pantry!
  const current = order(s)
  const need = ingredientNeeds(s)
  const planning = s.phase !== 'ready' && hasGuest(s)
  const preparing = s.phase === 'cooking'
  const [selected, select] = useState<Ingredient>(
    () => ingredientIds.find((id) => need.missing[id] > 0) ?? 'milk',
  )
  const [count, setCount] = useState<1 | 3 | 6>(1)
  const [fill, setFill] = useState(false)
  const packPrice = count === 6 ? 5 : count
  const price = fill ? need.shortage : packPrice
  const purchase: IngredientPurchase = fill ? { kind: 'order' } : { kind: 'pack', id: selected, count }
  const next = purchaseIngredients(s, purchase)
  const over = s.today.supplies + price - pantry.budget
  const [receipt, mark] = useState('')
  return (
    <div className="ingredient-shop">
      <BudgetPlan s={s} update={budget} />
      <h3>{en ? 'Ingredient shelves' : '厨房货架'}</h3>
      <div className="shelf-grid">
        {ingredientIds.map((id) => {
          const item = ingredients[id]
          return (
            <button
              key={id}
              aria-pressed={id === selected && !fill}
              className="shelf-card"
              onClick={() => {
                select(id)
                setFill(false)
                mark('')
              }}
            >
              <span aria-hidden="true">{item.icon}</span>
              <b>{en ? item.en : item.zh}</b>
              <small>
                {en ? 'In stock' : '现有'} {pantry.shelves[id]}
                {planning && need.missing[id] > 0 && (
                  <strong>
                    {' '}
                    · {en ? 'Short' : '缺'} {need.missing[id]}
                  </strong>
                )}
              </small>
            </button>
          )
        })}
      </div>
      <small>
        💧 {en ? 'Tap water · always free' : '自来水 · 免费取用'}
        {s.stock > 0 && ' · ' + (en ? 'Meal kits' : '材料包') + ' ' + s.stock}
      </small>
      {planning && (
        <div className="order-needs">
          <b>{en ? 'For this table' : '这桌用料'}</b>
          <div>
            {[
              ...(need.packs ? [(en ? 'Meal kits ' : '材料包 ') + need.packs] : []),
              ...ingredientIds
                .filter((id) => need.used[id] > 0)
                .map((id) => (en ? ingredients[id].en : ingredients[id].zh) + ' ×' + need.used[id]),
            ].join(' · ')}
          </div>
          {preparing && need.shortage > 0 && (
            <button
              className="soft"
              aria-pressed={fill}
              onClick={() => {
                setFill(true)
                mark('')
              }}
            >
              {en ? 'Fill this order' : '补齐这单'} · {need.shortage}
            </button>
          )}
        </div>
      )}
      <div className="pack-options" aria-label={en ? 'Pack size' : '进货数量'}>
        {(s.level >= 7 ? ([1, 3, 6] as const) : ([1, 3] as const)).map((n) => (
          <button
            key={n}
            className="soft"
            aria-pressed={!fill && count === n}
            onClick={() => {
              setCount(n)
              setFill(false)
              mark('')
            }}
          >
            {n} {en ? 'for' : '份 /'} {n === 6 ? 5 : n} {en ? (n === 1 ? 'coin' : 'coins') : '枚'}
          </button>
        ))}
      </div>
      <div className="order-needs">
        <b>
          {fill
            ? en
              ? 'Missing ingredients'
              : '本单缺料'
            : (en ? ingredients[selected].en : ingredients[selected].zh) + ' ×' + count}{' '}
          · 🪙 {price}
        </b>
        <div>
          {en ? 'After bills' : '买后留完账单'} {accounts(s).closing - price} ·{' '}
          {over > 0
            ? (en ? 'Over budget by ' : '超预算 ') + over
            : (en ? 'Budget left ' : '预算剩余 ') + -over}
        </div>
        {fill && price > s.cash && (
          <small>
            {en ? 'Pay at closing' : '打烊时还'} {price - s.cash}
          </small>
        )}
        <button
          className="primary"
          disabled={next === s}
          onClick={() => {
            buy(purchase)
            setFill(false)
            mark(en ? 'On the shelves!' : '已上架！')
          }}
        >
          {en ? 'Confirm purchase' : '确认进货'} · {price}
        </button>
        <span role="status">{receipt}</span>
      </div>
      {preparing && (
        <button className="primary" onClick={back}>
          {en ? 'Back to kitchen' : '回厨房'} →
        </button>
      )}
      <details>
        <summary>{en ? 'Recipes & cooking times' : '配方和制作时间'}</summary>
        {menu.map((item) => (
          <p key={item.id}>
            <b>{t(item.name)}</b> · {recipes[item.id].minutes} {en ? 'min' : '分钟'}
            <br />
            {recipes[item.id].uses
              .map(
                (id) =>
                  ingredients[id].icon + ' ' + (en ? ingredients[id].en : ingredients[id].zh) + ' ×1',
              )
              .join(' + ')}
            {recipes[item.id].water && (en ? ' + free water' : ' + 免费水')}
          </p>
        ))}
        <small>
          {en
            ? 'The speedy oven saves 15 minutes per table (minimum 15).'
            : '快速烤箱整桌省 15 分钟，每桌至少 15 分钟。'}
        </small>
      </details>
      {preparing && (
        <small>
          {en ? 'Order' : '本桌'} · {current.items.map((i) => t(menu[i].name)).join(' + ')}
        </small>
      )}
    </div>
  )
}

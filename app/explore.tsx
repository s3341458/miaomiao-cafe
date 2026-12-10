import { useLanguage } from './language'
import { useEffect, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import { guests, order, type Game } from '../game/cafe'
import { secrets } from '../game/discovery'
import { Art } from './playroom'

export function PlayDate({ id, finish, hit }: { id: number; finish: () => void; hit: () => void }) {
  const { en, cat } = useLanguage()
  const [step, stepTo] = useState(0)
  const spots = [
    [78, 71],
    [20, 28],
    [70, 29],
    [26, 72],
    [53, 45],
  ]
  const at = (n: number) => ({ left: spots[(id + n) % 5][0] + '%', top: spots[(id + n) % 5][1] + '%' })
  const toys = ['yarn', 'fish', 'star']
  return (
    <div className="playdate">
      <p>
        {en
          ? 'Help ' + cat(id) + ' catch the toy! Tap it 3 times for a tip. Take your time.'
          : '帮' + cat(id) + '追玩具，点中 3 次就能赚小费。慢慢来！'}
      </p>
      <div className="playfield">
        <span style={at(step + 4)}>
          <Art id={'pet' + id} />
        </span>
        <button
          key={step}
          aria-label={(en ? 'Catch toy ' : '抓住玩具 ') + (step + 1)}
          style={at(step)}
          onClick={() => {
            if (step === 2) {
              finish()
              return
            }
            hit()
            stepTo(step + 1)
          }}
        >
          <Art id={toys[(id + step) % 3]} />
        </button>
      </div>
      <div className="dots">
        {toys.map((_, i) => (
          <span key={i} className={i < step ? 'found' : ''}>
            {i < step ? <Check /> : i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}
export function Stickers({
  s,
  active,
  select,
  wear,
}: {
  s: Game
  active: number
  select: (slot: number) => void
  wear: (index: number) => void
}) {
  const { en, t, cat } = useLanguage()
  const worn = secrets[s.hats[active]]
  const count = s.cats.length
  return (
    <>
      {s.cats[active] && (
        <div className="sticker-preview">
          {count > 1 && (
            <button
              className="circle"
              aria-label={en ? 'Previous cat' : '上一只'}
              onClick={() => select((active + count - 1) % count)}
            >
              <ChevronLeft />
            </button>
          )}
          <button className="sticker-toggle" disabled={!worn} onClick={() => wear(-1)}>
            <span className="dress">
              <Art id={'pet' + s.cats[active].id} />
              {worn && <Art id={worn.prize} className="hat" />}
            </span>
            {worn ? (
              <span className="soft">
                <X size={17} />
                {en ? 'Remove sticker' : '取下贴纸'}
              </span>
            ) : (
              <small>{en ? 'No sticker' : '没戴贴纸'}</small>
            )}
          </button>
          {count > 1 && (
            <button
              className="circle"
              aria-label={en ? 'Next cat' : '下一只'}
              onClick={() => select((active + 1) % count)}
            >
              <ChevronRight />
            </button>
          )}
        </div>
      )}
      <h3 aria-live="polite">
        {s.cats[active]
          ? en
            ? 'Stickers for ' + cat(s.cats[active].id)
            : '给' + cat(s.cats[active].id) + '戴上贴纸'
          : en
            ? 'Adopt a cat to wear stickers'
            : '领养后可以给猫戴贴纸'}{' '}
        · {s.secrets.length} / {secrets.length}
      </h3>
      {secrets.map(({ prize, name, hint }, i) => {
        const have = s.secrets.includes(i)
        return (
          <button
            className="product sticker"
            key={prize}
            aria-pressed={s.hats[active] === i}
            onClick={() => wear(s.hats[active] === i ? -1 : i)}
            disabled={!have || !s.cats.length}
          >
            {have ? <Art id={prize} /> : <Sparkles />}
            <span>
              {t(name)}
              <small>
                {have
                  ? s.hats[active] === i
                    ? en
                      ? 'Tap to remove'
                      : '已戴上，点一下取下'
                    : en
                      ? 'Tap to wear'
                      : '点一下戴上'
                  : t(hint)}
              </small>
            </span>
          </button>
        )
      })}
    </>
  )
}

export function CatVisit({ s, slot, finish }: { s: Game; slot: number; finish: () => void }) {
  const { en, cat, t } = useLanguage()
  const [ready, setReady] = useState(false)
  const c = s.cats[slot],
    name = cat(c.id)
  const visitor = order(s).guest
  useEffect(() => {
    const wait = window.setTimeout(() => setReady(true), 1400)
    return () => window.clearTimeout(wait)
  }, [])
  return (
    <>
      <div className={'cat-visit ' + (ready ? 'approached' : '')}>
        <Art id={s.extension ? 'playground' : 'lounge'} className="preview" />
        <Art id={'guest' + visitor} className="friend" />
        <button
          disabled={!ready}
          onClick={finish}
          aria-label={en ? 'Gently pet ' + name : '轻轻摸摸' + name}
        >
          <Art id={'pet' + c.id} />
          {ready && <Art id="heart" className="visit-heart" />}
        </button>
      </div>
      <p aria-live="polite">
        {ready
          ? en
            ? name + ' came over! Tap gently, then give your cat a break.'
            : name + '主动走过来啦！轻轻摸一下，再让它休息。'
          : en
            ? t(guests[visitor]) + ' is waiting quietly. Let ' + name + ' come closer.'
            : t(guests[visitor]) + '在安静地等，先让' + name + '自己靠近。'}
      </p>
      <button className="primary" disabled={!ready} onClick={finish}>
        {ready ? (en ? 'Gentle pat' : '轻轻摸一下') : en ? 'Waiting quietly…' : '安静等一等…'}
      </button>
    </>
  )
}

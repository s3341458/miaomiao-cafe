import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { pets, type Game } from '../game/cafe'
import { secrets } from '../game/discovery'
import { Art } from './playroom'

export function PlayDate({ id, finish, hit }: { id: number; finish: () => void; hit: () => void }) {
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
      <p>帮{pets[id][0]}追玩具，点中 3 次就能赚小费。慢慢来！</p>
      <div className="playfield">
        <span style={at(step + 4)}>
          <Art id={'pet' + id} />
        </span>
        <button
          key={step}
          aria-label={'抓住玩具 ' + (step + 1)}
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
  wear,
}: {
  s: Game
  active: number
  wear: (index: number) => void
}) {
  return (
    <>
      <div className="dress">
        <Art id={'pet' + active} />
        {s.hats[active] >= 0 && <Art id={secrets[s.hats[active]].prize} className="hat" />}
      </div>
      <h3>
        给{pets[active][0]}戴上贴纸 · {s.secrets.length} / {secrets.length}
      </h3>
      {secrets.map(({ prize, name, hint }, i) => {
        const have = s.secrets.includes(i)
        return (
          <button
            className="product sticker"
            key={prize}
            onClick={() => wear(s.hats[active] === i ? -1 : i)}
            disabled={!have}
          >
            {have ? <Art id={prize} /> : <Sparkles />}
            <span>
              {name}
              <small>{have ? (s.hats[active] === i ? '已戴上，点一下取下' : '点一下戴上') : hint}</small>
            </span>
          </button>
        )
      })}
    </>
  )
}

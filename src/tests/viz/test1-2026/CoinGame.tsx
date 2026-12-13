import { useState } from 'react'
import { RichText } from '../../../components/RichText'
import {
  applyMove,
  codeToMath,
  confidentStart,
  isOver,
  jeffMove,
  loopInvariantHolds,
  playRound,
  type GameState,
  type Move,
  type Player,
  type Round,
} from './coinGame.algo'

const MAX_COINS = 20
const PRESETS: { label: string; x: number; y: number; starter: Player }[] = [
  { label: 'Equal piles, him first', x: 5, y: 5, starter: 'him' },
  { label: 'Unequal piles, me first', x: 7, y: 4, starter: 'me' },
]

const inputStyle = { font: 'inherit', fontFamily: 'var(--mono)', padding: '4px 12px', border: '1px solid var(--line-strong)', borderRadius: 999, background: 'var(--surface)', color: 'inherit', width: '4.5em' } as const
const panel = { border: '1px solid var(--line)', borderRadius: 'var(--radius)', padding: '10px 12px', margin: '8px 0' } as const

const stateText = (s: GameState) => `$\\langle \\text{${s.turn}}, ${s.x}, ${s.y} \\rangle$`
const moveText = (m: Move) => `${m.take} coin${m.take === 1 ? '' : 's'} from pile ${m.pile}`

function parsePile(text: string, name: string): number {
  const n = Number(text)
  if (text.trim() === '' || !Number.isInteger(n) || n < 0 || n > MAX_COINS) throw new Error(`${name} must be a whole number from 0 to ${MAX_COINS}`)
  return n
}

/** What Jeff's answer to (b) says about this start state. */
function startVerdict(s: GameState): string {
  if (s.turn === 'him' && s.x === s.y) return `Case 1: ${stateText(s)} with $x = y$. The loop invariant is already true, so I do nothing.`
  if (s.turn === 'me' && s.x > s.y) return `Case 2: ${stateText(s)} with $x > y$. My first move removes $x - y = ${s.x - s.y}$ from the first pile, giving $\\langle \\text{him}, ${s.y}, ${s.y} \\rangle$.`
  if (s.turn === 'me' && s.x < s.y) return `Case 3: ${stateText(s)} with $x < y$. My first move removes $y - x = ${s.y - s.x}$ from the second pile, giving $\\langle \\text{him}, ${s.x}, ${s.x} \\rangle$.`
  if (s.turn === 'him')
    return `Jeff says do not be confident from ${stateText(s)}: it is his turn and $x \\ne y$. He can take ${Math.abs(s.x - s.y)} from the bigger pile to make them equal, and then he is the one keeping the invariant. If he plays well, you lose. Try it: take ${Math.abs(s.x - s.y)} from pile ${s.x > s.y ? 1 : 2}.`
  return `Not a confident start either: ${stateText(s)} is my turn with $x = y$. Any move I make leaves $x \\ne y$ on his turn, so he can keep the invariant against me.`
}

function Pile({ n, label }: { n: number; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 30 }}>
      <span className="muted" style={{ fontFamily: 'var(--mono)', fontSize: 13, minWidth: 84 }}>
        {label} = {n}
      </span>
      <span style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }} aria-hidden>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} style={{ width: 16, height: 16, borderRadius: 99, background: 'var(--accent-soft)', border: '1.5px solid var(--accent)' }} />
        ))}
        {n === 0 && <span className="muted">empty</span>}
      </span>
    </div>
  )
}

function RoundCard({ r }: { r: Round }) {
  const heldBefore = loopInvariantHolds(r.before)
  const holds = loopInvariantHolds(r.after)
  return (
    <li style={{ ...panel, listStyle: 'none' }}>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 13 }} className="muted">
        t = {r.t}
      </div>
      <div>
        <RichText text={`${stateText(r.before)}: he takes ${moveText(r.his)}.`} />{' '}
        {r.mine ? (
          <RichText text={heldBefore ? `I take the same ${r.mine.take} from the other pile (mirror).` : `I take ${moveText(r.mine)} to make the piles equal.`} />
        ) : (
          <span>No coins are left on my turn.</span>
        )}
      </div>
      {r.mine && (
        <div style={{ marginTop: 4, fontWeight: 600, color: holds ? 'var(--right)' : 'var(--wrong)' }}>
          <RichText
            text={
              holds
                ? `LI$_{t+1}$: ${stateText(r.after)}, his turn and $x_{t+1} = y_{t+1} = ${r.after.x}$. Holds.`
                : `${stateText(r.after)}: LI$_{t+1}$ does not hold.`
            }
          />
        </div>
      )}
      {r.mine && heldBefore && (
        <div style={{ marginTop: 4, overflowX: 'auto' }}>
          <span className="muted">Code to math, by code, by LI$_t$, by code: </span>
          <RichText text={`$${codeToMath(r)}$`} />
        </div>
      )}
    </li>
  )
}

function EndPanel({ s }: { s: GameState }) {
  const iWin = s.turn === 'him'
  return (
    <div style={{ ...panel, borderColor: iWin ? 'var(--right)' : 'var(--wrong)', background: iWin ? 'var(--right-soft)' : 'var(--wrong-soft)' }} role="status">
      {iWin ? (
        <RichText text="Post condition. Exit: $x + y = 0$, and whoever's turn it is loses. The LI gives $x = y$ and his turn. Combining $x = y$ with $x + y = 0$ gives $x = y = 0$ on his turn. He loses, I win." />
      ) : (
        <RichText text="Exit: $x + y = 0$ on my turn, so I lose. The loop invariant was not true here, which is why Jeff only starts from the states in (b)." />
      )}
    </div>
  )
}

export function CoinGame() {
  const [xText, setXText] = useState('5')
  const [yText, setYText] = useState('5')
  const [starter, setStarter] = useState<Player>('him')
  const [rounds, setRounds] = useState<Round[]>([])
  const [takeText, setTakeText] = useState('1')
  const [moveError, setMoveError] = useState<string | null>(null)

  const reset = () => {
    setRounds([])
    setMoveError(null)
  }

  const setup = (
      <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setXText(String(p.x))
                setYText(String(p.y))
                setStarter(p.starter)
                reset()
              }}
            >
              {p.label} ({p.x}, {p.y})
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'center' }}>
          <label>
            Pile 1 <input style={inputStyle} inputMode="numeric" value={xText} onChange={(e) => {
                setXText(e.target.value)
                reset()
              }} />
          </label>
          <label>
            Pile 2 <input style={inputStyle} inputMode="numeric" value={yText} onChange={(e) => {
                setYText(e.target.value)
                reset()
              }} />
          </label>
          <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            Who starts
            {(['him', 'me'] as const).map((p) => (
              <button key={p} className={starter === p ? 'primary' : undefined} aria-pressed={starter === p} onClick={() => {
                  setStarter(p)
                  reset()
                }}>
                {p}
              </button>
            ))}
          </span>
        </div>
      </>
  )

  let start: GameState
  try {
    start = { turn: starter, x: parsePile(xText, 'Pile 1'), y: parsePile(yText, 'Pile 2') }
  } catch (e) {
    return (
      <div>
        {setup}
        <p role="alert" style={{ color: 'var(--wrong)', fontWeight: 600 }}>
          {(e as Error).message}
        </p>
      </div>
    )
  }

  // Establish: if I start, Jeff's first move (equalize) runs before the loop.
  const myFirst: Move | null = start.turn === 'me' && !isOver(start) ? jeffMove(start) : null
  const top: GameState = myFirst ? applyMove(start, myFirst) : start
  const now = rounds.length ? rounds[rounds.length - 1].after : top
  const over = isOver(now)
  const verdict = startVerdict(start)
  const confident = confidentStart(start)

  const play = (pile: 1 | 2) => {
    try {
      const take = Number(takeText)
      setRounds([...rounds, playRound(rounds.length, now, { pile, take })])
      setMoveError(null)
      setTakeText('1')
    } catch (e) {
      setMoveError((e as Error).message)
    }
  }

  return (
    <div style={{ minWidth: 0 }}>
      {setup}
      <p className="muted" style={{ fontSize: 14, margin: '8px 0 0' }}>
        You play the little brother ("him"). The site plays Jeff's strategy ("me").
      </p>
      <div style={{ ...panel, borderColor: confident ? 'var(--right)' : 'var(--warn)', background: confident ? 'var(--right-soft)' : 'var(--warn-soft)' }}>
        <strong>Establish LI. </strong>
        <RichText text={verdict} />
      </div>

      <div style={{ ...panel }}>
        <div style={{ marginBottom: 6 }}>
          <RichText text={`Now: ${stateText(now)}${over ? '' : now.turn === 'him' ? ', your move.' : '.'}`} />
        </div>
        <Pile n={now.x} label="pile 1, x" />
        <Pile n={now.y} label="pile 2, y" />
        {!over && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 10 }}>
            <label>
              Take <input style={inputStyle} inputMode="numeric" value={takeText} onChange={(e) => setTakeText(e.target.value)} aria-label="Coins to take" />
            </label>
            <button onClick={() => play(1)} disabled={now.x === 0}>
              from pile 1
            </button>
            <button onClick={() => play(2)} disabled={now.y === 0}>
              from pile 2
            </button>
          </div>
        )}
        {moveError && (
          <p role="alert" style={{ color: 'var(--wrong)', fontWeight: 600, margin: '6px 0 0' }}>
            {moveError}
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button onClick={() => setRounds(rounds.slice(0, -1))} disabled={rounds.length === 0}>
            Undo
          </button>
          <button onClick={reset} disabled={rounds.length === 0}>
            Restart
          </button>
        </div>
      </div>

      <ol style={{ padding: 0, margin: 0 }} aria-live="polite">
        {myFirst && (
          <li style={{ ...panel, listStyle: 'none' }}>
            <RichText text={`Before the loop: from ${stateText(start)} I take ${moveText(myFirst)}, giving ${stateText(top)}.`} />{' '}
            <strong style={{ color: loopInvariantHolds(top) ? 'var(--right)' : 'var(--wrong)' }}>
              {loopInvariantHolds(top) ? 'LI established.' : 'LI not established.'}
            </strong>
          </li>
        )}
        {rounds.map((r) => (
          <RoundCard key={r.t} r={r} />
        ))}
      </ol>
      {over && <EndPanel s={now} />}
    </div>
  )
}

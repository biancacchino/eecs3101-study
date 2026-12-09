import { useEffect, useMemo, useState } from 'react'
import type { Flashcard } from '../units/types'
import { useStored } from '../storage'
import { RichText } from './RichText'

const TOP_BOX = 4

/** Cards in the top box, saved so the home page can show it without loading the unit. */
export type CardScore = { solid: number; total: number }

// ponytail: Leitner boxes with no dates. The exam is days away, so "weakest first" beats spacing by calendar.
export function Flashcards({ id, cards }: { id: string; cards: Flashcard[] }) {
  const [boxes, setBoxes] = useStored<Record<string, number>>(`cards:${id}`, {})
  const boxOf = (c: Flashcard) => boxes[c.front] ?? 0

  // Weakest box first, then deck order. Recomputed only when the session restarts, so cards don't jump mid-review.
  const [round, setRound] = useState(0)
  const queue = useMemo(
    () => cards.map((c, i) => ({ c, i })).sort((a, b) => boxOf(a.c) - boxOf(b.c) || a.i - b.i).map((x) => x.c),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cards, round],
  )
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const mastered = cards.filter((c) => boxOf(c) >= TOP_BOX).length
  const [, setScore] = useStored<CardScore | null>(`cardscore:${id}`, null)
  useEffect(() => setScore({ solid: mastered, total: cards.length }), [mastered, cards.length, setScore])
  const card = queue[pos]

  function grade(knewIt: boolean) {
    setBoxes({ ...boxes, [card.front]: knewIt ? Math.min(boxOf(card) + 1, TOP_BOX) : 0 })
    setFlipped(false)
    setPos(pos + 1)
  }

  function restart() {
    setRound(round + 1)
    setPos(0)
    setFlipped(false)
  }

  return (
    <div className="cards">
      <div className="quiz-bar">
        <span>
          {pos} / {cards.length}
          <span className="sr-only"> cards gone through</span>
        </span>
        <button onClick={() => { setBoxes({}); restart() }}>Forget all</button>
      </div>
      {card ? (
        <>
          <button className={`card ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)} aria-live="polite">
            <span className="sr-only">{flipped ? 'Answer: ' : 'Question: '}</span>
            <span className="card-text">
              <RichText text={flipped ? card.back : card.front} />
            </span>
            {!flipped && <span className="muted card-tap">Tap to flip</span>}
          </button>
          <div className="card-actions">
            <button onClick={() => grade(false)} disabled={!flipped}>Didn’t know</button>
            <button className="primary" onClick={() => grade(true)} disabled={!flipped}>Knew it</button>
          </div>
        </>
      ) : (
        <div className="card-done">
          <p>Round done. {mastered}/{cards.length} cards solid.</p>
          <button className="primary" onClick={restart}>Next round, weakest first</button>
        </div>
      )}
    </div>
  )
}

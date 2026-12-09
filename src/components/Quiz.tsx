import { useState } from 'react'
import type { QuizQuestion } from '../units/types'
import { useStored } from '../storage'
import { RichText } from './RichText'

export type QuizScore = { best: number; total: number }

/** Answers lock on first click, then show why. Best score is saved per quiz id. */
export function Quiz({ id, questions }: { id: string; questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const [score, setScore] = useStored<QuizScore>(`quiz:${id}`, { best: 0, total: questions.length })

  const answered = picked.filter((p) => p !== null).length
  const correct = picked.filter((p, i) => p === questions[i].answer).length
  const finished = answered === questions.length

  function pick(qi: number, ci: number) {
    if (picked[qi] !== null) return
    const next = picked.map((p, i) => (i === qi ? ci : p))
    setPicked(next)
    if (next.every((p) => p !== null)) {
      const right = next.filter((p, i) => p === questions[i].answer).length
      setScore({ best: Math.max(score.best, right), total: questions.length })
    }
  }

  return (
    <div className="quiz">
      <div className="quiz-bar">
        <span>
          {answered} / {questions.length}
          <span className="sr-only"> answered, {correct} right</span>
        </span>
        {/* One segment per question: grey until answered, then green or coral. */}
        <div className="quiz-progress" aria-hidden="true">
          {questions.map((q, i) => (
            <span key={i} className={picked[i] === null ? '' : picked[i] === q.answer ? 'right' : 'wrong'} />
          ))}
        </div>
        <button onClick={() => setPicked(questions.map(() => null))} disabled={answered === 0}>
          Reset
        </button>
      </div>
      <ol className="quiz-list">
        {questions.map((q, qi) => {
          const p = picked[qi]
          return (
            <li key={qi} className="quiz-q">
              <p className="quiz-prompt">
                <RichText text={q.q} />
              </p>
              <div className="quiz-choices">
                {q.choices.map((c, ci) => {
                  const state = p === null ? '' : ci === q.answer ? 'right' : ci === p ? 'wrong' : 'dim'
                  return (
                    <button key={ci} className={`choice ${state}`} onClick={() => pick(qi, ci)} disabled={p !== null}>
                      <span className="choice-letter">{String.fromCharCode(65 + ci)}</span>
                      {/* One span so text and math wrap together instead of becoming separate flex items. */}
                      <span className="choice-text"><RichText text={c} /></span>
                    </button>
                  )
                })}
              </div>
              {p !== null && (
                <p className={`quiz-why ${p === q.answer ? 'right' : 'wrong'}`}>
                  <strong>{p === q.answer ? 'Right. ' : 'Not quite. '}</strong>
                  <RichText text={q.why} />
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {finished && (
        <div className="quiz-done">
          <p>
            {correct}/{questions.length}. {correct === questions.length ? 'Clean sweep.' : 'Reset and redo the ones you missed.'}
          </p>
          <p className="muted">Best so far: {score.best}/{questions.length}</p>
        </div>
      )}
    </div>
  )
}

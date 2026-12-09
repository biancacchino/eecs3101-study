import { useEffect, useState, type ReactNode } from 'react'

export type Frame = {
  /** What happens in this step, one or two sentences. */
  caption: ReactNode
  view: ReactNode
}

/** Step-through player for any visualizer: compute the frames up front, this shows them. */
export function Stepper({ title, frames }: { title: string; frames: Frame[] }) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const last = frames.length - 1

  useEffect(() => {
    if (!playing) return
    if (i >= last) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setI(i + 1), 900)
    return () => clearTimeout(t)
  }, [playing, i, last])

  if (frames.length === 0) throw new Error(`Stepper "${title}" has no frames`)
  const frame = frames[Math.min(i, last)]

  return (
    <figure
      className="stepper"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, last))
        if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0))
      }}
    >
      <figcaption className="stepper-head">
        <span>{title}</span>
        <span className="stepper-count">
          step {i + 1} / {frames.length}
        </span>
      </figcaption>
      <div className="stepper-view">{frame.view}</div>
      <div className="stepper-caption" aria-live="polite">{frame.caption}</div>
      <div className="stepper-controls">
        <button onClick={() => setI(0)} disabled={i === 0} aria-label="First step">⏮</button>
        <button onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
        <button className="primary" onClick={() => (i >= last ? setI(0) : setPlaying(!playing))}>
          {i >= last ? 'Restart' : playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={() => setI(i + 1)} disabled={i >= last}>Next</button>
        <input type="range" min={0} max={last} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label="Step" />
      </div>
    </figure>
  )
}

export type CellState = 'empty' | 'filled' | 'active' | 'reading' | 'best' | 'path'

/** A labelled table of cells, for DP tables and similar. `state` colours each cell. */
export function Grid({
  rows,
  cols,
  cells,
  state,
  corner = '',
}: {
  rows: ReactNode[]
  cols: ReactNode[]
  cells: ReactNode[][]
  state?: (r: number, c: number) => CellState
  corner?: ReactNode
}) {
  return (
    <div className="grid-wrap">
      <table className="grid">
        <thead>
          <tr>
            <th>{corner}</th>
            {cols.map((c, j) => (
              <th key={j}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th>{r}</th>
              {cols.map((_, j) => (
                <td key={j} className={`cell-${state?.(i, j) ?? 'filled'}`}>
                  {cells[i]?.[j] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

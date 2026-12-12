import type { CSSProperties, ReactNode } from 'react'
import { jeffFigures, type JeffFigureName } from './matrix'

export type Tone = 'plain' | 'ring' | 'line' | 'a' | 'b' | 'c' | 'path' | 'here' | 'dim' | 'filled'

const toneStyle: Record<Tone, CSSProperties> = {
  plain: {},
  ring: { background: 'var(--surface-2)' },
  line: { background: 'var(--reading)' },
  a: { background: 'var(--best)', fontWeight: 700, boxShadow: 'inset 0 0 0 2px var(--right)' },
  b: { background: 'var(--active)', fontWeight: 700, boxShadow: 'inset 0 0 0 2px var(--active-border)' },
  c: { background: 'var(--coral-soft)', fontWeight: 700, boxShadow: 'inset 0 0 0 2px var(--coral)' },
  path: { background: 'var(--best)', fontWeight: 700 },
  here: { background: 'var(--active)', fontWeight: 700, boxShadow: 'inset 0 0 0 2px var(--active-border)' },
  dim: { color: 'var(--muted)', opacity: 0.55 },
  filled: { color: 'var(--muted)' },
}

export type Outline = { top: number; bottom: number; left: number; right: number }

/**
 * A matrix drawn as a table of cells. Coordinates are display coordinates (the ring Jeff draws counts).
 * `outline` gets a thick border, like the box in Jeff's figures.
 */
export function MatrixView({
  cells,
  tone = () => 'plain',
  outline,
  onCellClick,
  canClick = () => true,
  label,
}: {
  cells: ReactNode[][]
  tone?: (r: number, c: number) => Tone
  outline?: Outline
  onCellClick?: (r: number, c: number) => void
  canClick?: (r: number, c: number) => boolean
  label: string
}) {
  const thick = '2.5px solid currentColor'
  const thin = '1px solid var(--line)'
  return (
    <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
      <table aria-label={label} style={{ borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums', margin: '0 auto' }}>
        <tbody>
          {cells.map((row, r) => (
            <tr key={r}>
              {row.map((value, c) => {
                const inside = outline && outline.top <= r && r <= outline.bottom && outline.left <= c && c <= outline.right
                const style: CSSProperties = {
                  width: '2.1em',
                  minWidth: '2.1em',
                  height: '2.1em',
                  padding: 0,
                  textAlign: 'center',
                  border: thin,
                  borderTop: inside && r === outline.top ? thick : thin,
                  borderBottom: inside && r === outline.bottom ? thick : thin,
                  borderLeft: inside && c === outline.left ? thick : thin,
                  borderRight: inside && c === outline.right ? thick : thin,
                  ...toneStyle[tone(r, c)],
                }
                return (
                  <td key={c} style={style}>
                    {onCellClick && canClick(r, c) ? (
                      <button
                        onClick={() => onCellClick(r, c)}
                        aria-label={`Start at row ${r}, column ${c}`}
                        style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%', height: '100%', lineHeight: '2.1em' }}
                      >
                        {value}
                      </button>
                    ) : (
                      value
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One of Jeff's figures from the test, drawn as he drew it. Bold or italic cells are highlighted. */
export function JeffFigure({ name, caption }: { name: JeffFigureName; caption: string }) {
  const fig = jeffFigures[name]
  const R = fig.length
  const C = fig[0].length
  const marked = (r: number, c: number) => fig[r][c].startsWith('*')
  return (
    <figure style={{ margin: '1em 0', display: 'inline-block', maxWidth: '100%', verticalAlign: 'top', marginRight: '1.5em' }}>
      <MatrixView
        label={caption}
        cells={fig.map((row) => row.map((t) => (t.startsWith('*') ? <em>{t.slice(1)}</em> : t)))}
        outline={{ top: 1, bottom: R - 2, left: 1, right: C - 2 }}
        tone={(r, c) => (marked(r, c) ? (name === 'hill' ? 'path' : 'a') : r === 0 || c === 0 || r === R - 1 || c === C - 1 ? 'ring' : 'plain')}
      />
      <figcaption style={{ fontSize: '0.875rem', color: 'var(--muted)', textAlign: 'center', marginTop: 4 }}>{caption}</figcaption>
    </figure>
  )
}

/** Jeff's "Narrowing the Search Space" sketch: split by a column, keep a half, split it by a row, and so on. */
export function NarrowingSketch() {
  const boxes: [number, number, number, number][] = [
    [0, 0, 160, 160],
    [0, 0, 80, 160],
    [0, 80, 80, 80],
    [40, 80, 40, 80],
    [40, 80, 40, 40],
    [60, 80, 20, 40],
  ]
  return (
    <figure style={{ margin: '1em 0', display: 'inline-block', verticalAlign: 'top', marginRight: '1.5em' }}>
      <svg viewBox="-2 -2 164 164" width="150" height="150" role="img" aria-label="A square cut in half again and again, alternating columns and rows" style={{ color: 'currentColor' }}>
        {boxes.map(([x, y, w, h], k) => (
          <rect key={k} x={x} y={y} width={w} height={h} fill={k === boxes.length - 1 ? 'var(--best)' : 'none'} stroke="currentColor" strokeWidth={1.5} />
        ))}
      </svg>
      <figcaption style={{ fontSize: '0.875rem', color: 'var(--muted)', textAlign: 'center', marginTop: 4 }}>Narrowing the Search Space</figcaption>
    </figure>
  )
}

import type { ReactNode } from 'react'

export type DrawNode = { id: string; x: number; y: number; fill?: string; stroke?: string; strokeWidth?: number; note?: string }
export type DrawEdge = { from: string; to: string; label?: string; color?: string; width?: number; dashed?: boolean }

const R = 13

/** Directed graph in SVG. An edge whose reverse is also drawn bends to one side so both stay visible. */
export function GraphSvg({ nodes, edges, width, height, label, children }: { nodes: DrawNode[]; edges: DrawEdge[]; width: number; height: number; label: string; children?: ReactNode }) {
  const at = new Map(nodes.map((n) => [n.id, n]))
  const has = new Set(edges.map((e) => `${e.from}>${e.to}`))
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={label} style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 12, flex: 'none' }}>
      {edges.map((e) => {
        const a = at.get(e.from)
        const b = at.get(e.to)
        if (!a || !b) throw new Error(`edge ${e.from}->${e.to} has a node that is not drawn`)
        const dx = b.x - a.x
        const dy = b.y - a.y
        const len = Math.hypot(dx, dy)
        const ux = dx / len
        const uy = dy / len
        // Perpendicular, to the right of the direction of travel.
        const px = -uy
        const py = ux
        const bend = has.has(`${e.to}>${e.from}`) ? 16 : 0
        const cx = (a.x + b.x) / 2 + px * bend
        const cy = (a.y + b.y) / 2 + py * bend
        const start = toward(a.x, a.y, cx, cy, R)
        const end = toward(b.x, b.y, cx, cy, R + 1)
        const color = e.color ?? 'var(--muted)'
        const w = e.width ?? 1.3
        // Arrowhead along the tangent at the end of the curve.
        const tx = end.x - cx
        const ty = end.y - cy
        const tl = Math.hypot(tx, ty)
        const hx = tx / tl
        const hy = ty / tl
        const size = 6 + w
        const head = `${end.x},${end.y} ${end.x - hx * size - hy * size * 0.5},${end.y - hy * size + hx * size * 0.5} ${end.x - hx * size + hy * size * 0.5},${end.y - hy * size - hx * size * 0.5}`
        const mx = 0.25 * start.x + 0.5 * cx + 0.25 * end.x + px * 8
        const my = 0.25 * start.y + 0.5 * cy + 0.25 * end.y + py * 8
        return (
          <g key={`${e.from}>${e.to}`}>
            <path d={`M${start.x},${start.y} Q${cx},${cy} ${end.x},${end.y}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray={e.dashed ? '5 3' : undefined} />
            <polygon points={head} fill={color} />
            {e.label && (
              <text x={mx} y={my + 4} textAnchor="middle" fill="currentColor" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke" fontSize={11}>
                {e.label}
              </text>
            )}
          </g>
        )
      })}
      {nodes.map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={R} fill={n.fill ?? 'var(--surface)'} stroke={n.stroke ?? 'currentColor'} strokeWidth={n.strokeWidth ?? 1.3} />
          <text x={n.x} y={n.y + 4} textAnchor="middle" fill="currentColor" fontWeight={600}>
            {n.id}
          </text>
          {n.note && (
            <text x={n.x + R + 2} y={n.y + R + 8} fill="var(--accent)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke" fontSize={10.5}>
              {n.note}
            </text>
          )}
        </g>
      ))}
      {children}
    </svg>
  )
}

function toward(x: number, y: number, tx: number, ty: number, r: number) {
  const l = Math.hypot(tx - x, ty - y)
  return { x: x + ((tx - x) / l) * r, y: y + ((ty - y) / l) * r }
}

export function Swatch({ fill, stroke = 'currentColor', dashed = false }: { fill: string; stroke?: string; dashed?: boolean }) {
  return (
    <svg width={14} height={14} style={{ verticalAlign: '-2px' }} aria-hidden>
      <rect x={1} y={1} width={12} height={12} rx={3} fill={fill} stroke={stroke} strokeDasharray={dashed ? '3 2' : undefined} />
    </svg>
  )
}

export function Legend({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', fontSize: '0.8rem', marginBottom: 8 }}>{children}</div>
}

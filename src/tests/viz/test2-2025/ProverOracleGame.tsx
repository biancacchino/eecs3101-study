import type { CSSProperties } from 'react'
import { RichText } from '../../../components/RichText'
import { Stepper, type Frame } from '../../../components/Stepper'
import { GAME, ROLES, STATEMENT, VARIABLES, type GameFrame } from './proverOracle.algo'

const box: CSSProperties = { border: '1px solid var(--line)', borderRadius: 8, padding: '6px 10px', fontSize: '0.82rem' }

function Statement({ lines }: { lines: string[] }) {
  return (
    <div style={{ ...box, lineHeight: 1.6 }}>
      {STATEMENT.map((l) => {
        const on = lines.includes(l.id)
        const indent = l.text.startsWith('  ')
        return (
          <div key={l.id} style={{ paddingLeft: indent ? 18 : 0, borderRadius: 4, background: on ? 'var(--active)' : 'transparent', outline: on ? '1px solid var(--active-border)' : 'none', opacity: lines.length && !on ? 0.6 : 1 }}>
            {indent && '– '}
            <RichText text={l.text.trim()} />
          </div>
        )
      })}
    </div>
  )
}

function Roles({ frame }: { frame: GameFrame }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(100px, 1fr))', gap: 8 }}>
      {ROLES.map((r) => {
        const on = frame.role === r.id
        return (
          <div key={r.id} style={{ ...box, borderColor: on ? 'var(--active-border)' : 'var(--line)', borderWidth: on ? 2 : 1, background: on ? 'var(--active)' : 'transparent' }}>
            <div style={{ fontWeight: 700 }}>{r.name}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{r.job}</div>
            {on && <div style={{ marginTop: 4, color: 'var(--accent)', fontWeight: 600, fontSize: '0.75rem' }}>playing now</div>}
          </div>
        )
      })}
    </div>
  )
}

function StoryMap({ upTo }: { upTo: number }) {
  const known = new Set(GAME.slice(0, upTo + 1).flatMap((f) => f.defines))
  const fresh = new Set(GAME[upTo].defines)
  const rows = VARIABLES.filter((v) => known.has(v.tex))
  if (rows.length === 0) return null
  const td: CSSProperties = { padding: '2px 8px', borderBottom: '1px solid var(--line)' }
  return (
    <table style={{ borderCollapse: 'collapse', fontSize: '0.8rem' }}>
      <thead>
        <tr style={{ color: 'var(--muted)' }}>
          <th style={{ ...td, textAlign: 'left' }}>variable</th>
          <th style={{ ...td, textAlign: 'left' }}>in the story</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((v) => (
          <tr key={v.tex} style={{ background: fresh.has(v.tex) ? 'var(--best)' : 'transparent' }}>
            <td style={{ ...td, whiteSpace: 'nowrap' }}>
              <RichText text={`$${v.tex}$`} />
            </td>
            <td style={td}>{v.meaning}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const frames: Frame[] = GAME.map((f, i) => ({
  caption: (
    <>
      <b>
        <RichText text={f.lead} />
      </b>{' '}
      <RichText text={f.says} />
    </>
  ),
  view: (
    <div style={{ display: 'grid', gap: 10, minWidth: 320 }}>
      <Roles frame={f} />
      <Statement lines={f.lines} />
      <StoryMap upTo={i} />
    </div>
  ),
}))

export function ProverOracleGame() {
  return <Stepper title="Maintain the loop invariant: the mom, the son and the law test" frames={frames} />
}

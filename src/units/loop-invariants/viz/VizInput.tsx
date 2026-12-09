import type { ReactNode } from 'react'

const rowStyle = { display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'center', margin: '0.5em 0' } as const
const inputStyle = { font: 'inherit', fontFamily: 'var(--mono)', padding: '4px 12px', border: '1px solid var(--line-strong)', borderRadius: 999, background: 'var(--surface)', color: 'inherit', maxWidth: '100%' } as const

export function VizInputs({ children }: { children: ReactNode }) {
  return <div style={rowStyle}>{children}</div>
}

export function VizField({ label, value, onChange, width }: { label: string; value: string; onChange: (value: string) => void; width: string }) {
  return (
    <label style={{ display: 'flex', gap: 6, alignItems: 'center', maxWidth: '100%' }}>
      <span>{label}</span>
      <input style={{ ...inputStyle, width }} value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
    </label>
  )
}

export function VizError({ message }: { message: string }) {
  return (
    <p role="alert" style={{ color: 'var(--wrong)', fontWeight: 600 }}>
      {message}
    </p>
  )
}


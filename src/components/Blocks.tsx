import type { ReactNode } from 'react'

/** Click-to-reveal hint. Native <details>, so it works without JS state and with the keyboard. */
export function Hint({ children, label = 'Hint' }: { children: ReactNode; label?: string }) {
  return (
    <details className="reveal hint">
      <summary>{label}</summary>
      <div className="reveal-body">{children}</div>
    </details>
  )
}

export function Solution({ children, label = 'Solution', unofficial = false }: { children: ReactNode; label?: string; unofficial?: boolean }) {
  return (
    <details className="reveal solution">
      <summary>
        {label}
        {unofficial && <span className="tag">unofficial</span>}
      </summary>
      <div className="reveal-body">{children}</div>
    </details>
  )
}

type CalloutKind = 'idea' | 'exam' | 'trap' | 'steps'
const calloutTitle: Record<CalloutKind, string> = {
  idea: 'Intuition',
  exam: 'On the exam',
  trap: 'Common mistake',
  steps: 'Jeff’s steps',
}

export function Callout({ kind = 'idea', title, children }: { kind?: CalloutKind; title?: string; children: ReactNode }) {
  return (
    <aside className={`callout callout-${kind}`}>
      <p className="callout-title">{title ?? calloutTitle[kind]}</p>
      {children}
    </aside>
  )
}

/** One practice question: number, prompt, then Hint/Solution children. */
export function Problem({ n, title, source, children }: { n: number | string; title?: string; source?: string; children: ReactNode }) {
  return (
    <section className="problem" id={`p${n}`}>
      <h3>
        <span className="problem-num">{n}</span> {title}
        {source && <span className="problem-source">{source}</span>}
      </h3>
      {children}
    </section>
  )
}

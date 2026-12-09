import katex from 'katex'
import { Fragment } from 'react'

// Splits on $math$ and `code`. Everything else is plain text, so no HTML injection from content strings.
const TOKEN = /(\$[^$]+\$|`[^`]+`)/g

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 1) {
          const html = katex.renderToString(part.slice(1, -1), { throwOnError: false })
          return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return <code key={i}>{part.slice(1, -1)}</code>
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

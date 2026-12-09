/** Parses "3, 8 14" into numbers. Throws on anything that is not a number, so the viz shows the error instead of guessing. */
export function parseNumbers(text: string, maxCount: number): number[] {
  const parts = text.split(/[\s,]+/).filter(Boolean)
  if (parts.length > maxCount) throw new Error(`Use at most ${maxCount} numbers so it fits on screen`)
  return parts.map((part) => {
    const value = Number(part)
    if (!Number.isFinite(value)) throw new Error(`"${part}" is not a number`)
    return value
  })
}

/** Runs a frame builder and turns a thrown precondition error into a message. */
export function tryBuild<T>(build: () => T): { ok: true; value: T } | { ok: false; message: string } {
  try {
    return { ok: true, value: build() }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) }
  }
}

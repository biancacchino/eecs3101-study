// Ethiopian (Egyptian) multiplication from practice Q14: a shrinking instance.
// LI: l * r + s = x * y.
// Step, half 1: if l is odd, l = l - 1 and s = s + r.
// Step, half 2: l = l / 2 and r = 2r.
// Exit when l = 0. Then s = x * y.

export type EthiopianState = {
  kind: 'top' | 'half1' | 'half2' | 'end'
  l: number
  r: number
  s: number
  iteration: number
  note: string
}

export function ethiopian(x: number, y: number): EthiopianState[] {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 1 || y < 1) throw new Error('Precondition fails: x and y must be positive integers')
  let l = x
  let r = y
  let s = 0
  let iteration = 0
  const states: EthiopianState[] = [{ kind: 'top', l, r, s, iteration, note: `Establish the LI: l = x, r = y, s = 0, so l*r + s = x*y + 0.` }]
  while (l !== 0) {
    if (l % 2 === 1) {
      l -= 1
      s += r
      states.push({ kind: 'half1', l, r, s, iteration, note: `l was odd: l'' = l' - 1 and s'' = s' + r'. Then (l'-1)r' + (s'+r') = l'r' + s'. One row of the rectangle moved into s.` })
    } else {
      states.push({ kind: 'half1', l, r, s, iteration, note: `l is even: the first half of the step does nothing.` })
    }
    l /= 2
    r *= 2
    iteration++
    states.push({ kind: 'half2', l, r, s, iteration, note: `l''' = l''/2 and r''' = 2r''. Then (l''/2)(2r'') + s'' = l''r'' + s''. Same area, half as tall and twice as wide.` })
  }
  states.push({ kind: 'end', l, r, s, iteration, note: `Exit: l = 0. LI gives 0*r + s = x*y, so return s = ${s}.` })
  return states
}

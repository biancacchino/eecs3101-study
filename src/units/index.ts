import type { UnitContent, UnitMeta } from './types'

const src = (slides: string[], unit?: string, steps: string[] = []) => [
  ...slides.map((f) => ({ label: 'Slides', file: f })),
  ...steps.map((f) => ({ label: f.startsWith('metasteps-unit3') ? '2014 unit test' : 'Meta steps', file: f })),
  ...(unit ? [
    { label: 'Practice questions', file: `${unit}-practice-questions.pdf` },
    { label: 'Practice answers', file: `${unit}-practice-answers.pdf` },
  ] : []),
]

// Order follows the course. Each unit loads only when opened.
export const units: UnitMeta[] = [
  { slug: 'logic', num: '0', title: 'Logic primer', examNote: 'Background for every proof', sources: src(['3101-00-Logic.pdf']), load: () => import('./logic') },
  { slug: 'loop-invariants', num: '1', title: 'Loop invariants', examNote: 'Written', sources: src(['01-Iterative.pdf'], 'unit1', ['metasteps-unit1.pdf']), load: () => import('./loop-invariants') },
  { slug: 'recursion', num: '2', title: 'Recursion', examNote: 'Written', sources: src(['02-Recursion.pdf'], 'unit2', ['metasteps-unit2.pdf']), load: () => import('./recursion') },
  { slug: 'graphs', num: '3', title: 'Graph algorithms', examNote: 'True/false', sources: src(['03-Searching.pdf', '03.5-NetworkFlow.pdf'], 'unit3', ['metasteps-unit3-1.pdf', 'metasteps-unit3-2.pdf']), load: () => import('./graphs') },
  { slug: 'greedy', num: '4', title: 'Greedy algorithms', examNote: 'Written', sources: src(['04-Greedy.pdf'], 'unit4', ['metasteps-unit4.pdf']), load: () => import('./greedy') },
  { slug: 'dp', num: '5', title: 'Dynamic programming', examNote: 'Written, twice the marks', sources: src(['05-DynamicProgramming.pdf'], 'unit5', ['metasteps-unit-5.pdf']), load: () => import('./dp') },
  { slug: 'np', num: '6', title: 'Reductions and NP', examNote: 'True/false', sources: src(['06-NP_Complete.pdf'], 'unit6'), load: () => import('./np') },
]

export const findUnit = (slug: string | undefined) => units.find((u) => u.slug === slug)

const cache = new Map<string, Promise<UnitContent>>()

/** Same promise every call, so React's `use()` can suspend on it. */
export function loadUnit(meta: UnitMeta): Promise<UnitContent> {
  let p = cache.get(meta.slug)
  if (!p) {
    p = meta.load().then((m) => m.default)
    cache.set(meta.slug, p)
  }
  return p
}

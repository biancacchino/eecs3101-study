import type { ComponentType } from 'react'

export type PastTest = {
  id: string
  title: string
  /** What the test covers, one line. */
  topics: string
  /** Jeff's answer key in public/pdf/tests. */
  pdf: string
  load: () => Promise<{ default: ComponentType }>
}

// Newest first: the 2026 tests are closest to what the final will look like.
export const pastTests: PastTest[] = [
  { id: 'test1-2026', title: 'Test 1, Fall 2026', topics: 'Coin piles game (loop invariant), MaxInTree (recursion)', pdf: 'test1_26.pdf', load: () => import('./test1-2026.mdx') },
  { id: 'test2-2026', title: 'Test 2, Fall 2026', topics: 'Counting leaves, recurrences, DFS cycles, max flow, making change', pdf: 'test2_26.pdf', load: () => import('./test2-2026.mdx') },
  { id: 'test1-2025', title: 'Test 1, Fall 2025', topics: 'Local minimum in a matrix (loop invariant)', pdf: 'test1_25.pdf', load: () => import('./test1-2025.mdx') },
  { id: 'test2-2025', title: 'Test 2, Fall 2024-25', topics: 'Kth smallest in a tree, quick answers, greedy prover game', pdf: 'test2_25.pdf', load: () => import('./test2-2025.mdx') },
]

export const findTest = (id: string | undefined) => pastTests.find((t) => t.id === id)

const cache = new Map<string, Promise<ComponentType>>()

/** Same promise every call, so React's `use()` can suspend on it. */
export function loadTest(test: PastTest): Promise<ComponentType> {
  let p = cache.get(test.id)
  if (!p) {
    p = test.load().then((m) => m.default)
    cache.set(test.id, p)
  }
  return p
}

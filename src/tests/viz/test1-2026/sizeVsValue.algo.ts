// Q1(d): the value N of the input versus its size n (number of digits). Pure functions, no React.

/** The number Jeff's mom says in Q1(d). */
export const MOM_NUMBER = '4436164436'

/** An n-digit example value: Jeff's digits repeated, so n = 10 is exactly his number. */
export function exampleDigits(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 15) throw new Error('n must be a whole number from 1 to 15')
  return MOM_NUMBER.repeat(2).slice(0, n)
}

export type SizeRow = {
  /** Size of the input: digits Mom says. */
  n: number
  /** Value of the input: coins in each pile. */
  N: number
  /** Iterations when he takes one coin each time and I mirror: T = N. */
  iterations: number
  /** High-school multiplication of two n-digit numbers, Theta(n^2). */
  multiplySteps: number
  /** At one iteration per second. */
  years: number
}

const SECONDS_PER_YEAR = 365.25 * 24 * 60 * 60

export function sizeRow(n: number): SizeRow {
  const N = Number(exampleDigits(n))
  return { n, N, iterations: N, multiplySteps: n * n, years: N / SECONDS_PER_YEAR }
}

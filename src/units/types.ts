import type { ComponentType } from 'react'

/** Text in quiz questions and flashcards. `$...$` renders as math, `` `...` `` as code. */
export type Rich = string

export type QuizQuestion = {
  q: Rich
  choices: Rich[]
  /** Index into `choices`. */
  answer: number
  /** Why the answer is right, and why the tempting wrong one is wrong. */
  why: Rich
}

export type Flashcard = { front: Rich; back: Rich }

/** Everything one unit's folder exports as its default. */
export type UnitContent = {
  Lesson: ComponentType
  Practice: ComponentType
  Cheatsheet: ComponentType
  quiz: QuizQuestion[]
  cards: Flashcard[]
}

export type UnitMeta = {
  slug: string
  num: string
  title: string
  /** What the exam does with this unit, from the prof. */
  examNote: string
  /** PDFs in public/pdf, linked from the unit page. */
  sources: { label: string; file: string }[]
  load: () => Promise<{ default: UnitContent }>
}

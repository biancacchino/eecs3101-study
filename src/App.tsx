import { Suspense, use, useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { findUnit, loadUnit, units } from './units'
import type { UnitMeta } from './units/types'
import { Quiz, type QuizScore } from './components/Quiz'
import { Flashcards, type CardScore } from './components/Flashcards'
import { readStored } from './storage'
import { findTest, loadTest, pastTests, type PastTest } from './tests'

const EXAM = new Date('2026-12-15T19:00:00-05:00')
const TABS = [
  { id: 'lesson', label: 'Lesson' },
  { id: 'practice', label: 'Practice' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'cards', label: 'Flashcards' },
  { id: 'cheatsheet', label: 'Cheat sheet' },
] as const
type Tab = (typeof TABS)[number]['id']

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand">EECS 3101</Link>
        <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
          Units
        </button>
      </header>
      <nav className={`sidebar ${menuOpen ? 'open' : ''}`} aria-label="Units">
        <Link to="/" className="brand side-brand">EECS 3101</Link>
        {units.map((u) => (
          <NavLink key={u.slug} to={`/u/${u.slug}/lesson`} className={({ isActive }) => (isActive || pathname.startsWith(`/u/${u.slug}/`) ? 'active' : '')}>
            <span className="unit-num">{u.num}</span> {u.title}
          </NavLink>
        ))}
        <p className="side-heading">Past tests</p>
        {pastTests.map((t) => (
          <NavLink key={t.id} to={`/tests/${t.id}`}>{t.title}</NavLink>
        ))}
      </nav>
      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/u/:slug" element={<UnitRedirect />} />
          <Route path="/u/:slug/:tab" element={<UnitPage />} />
          <Route path="/tests/:id" element={<TestPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

function Countdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])
  const ms = EXAM.getTime() - now
  if (ms <= 0) return <p className="countdown"><strong>Exam day</strong><span>You’ve got this.</span></p>
  const days = Math.floor(ms / 86_400_000)
  const hours = Math.floor((ms % 86_400_000) / 3_600_000)
  return (
    <p className="countdown">
      <strong>{days}d {hours}h</strong>
      <span>until the exam, Tue Dec 15, 7pm</span>
    </p>
  )
}

function Home() {
  return (
    <article className="home">
      <h1>EECS 3101 study</h1>
      <div className="hero-foot">
        <p className="lede">
          Each unit has a short lesson, Jeff’s steps, every practice question with hidden solutions, a quiz, flashcards and a
          cheat sheet. Your quiz scores and flashcards are saved in this browser.
        </p>
        <Countdown />
      </div>
      <h2>What’s on the exam</h2>
      <ol className="unit-list">
        {units.map((u) => {
          const quiz = readStored<QuizScore | null>(`quiz:${u.slug}`, null)
          const cards = readStored<CardScore | null>(`cardscore:${u.slug}`, null)
          return (
            <li key={u.slug}>
              <Link to={`/u/${u.slug}/lesson`} className={`unit-row ${u.slug === 'dp' ? 'heavy' : ''}`}>
                <span className="unit-row-num">{u.num}</span>
                <span className="unit-row-title">{u.title}</span>
                <span className="unit-row-note">{u.examNote}</span>
                <span className="unit-row-score">
                  {quiz && <span>quiz {quiz.best}/{quiz.total}</span>}
                  {cards && <span>cards {cards.solid}/{cards.total}</span>}
                </span>
                <span className="unit-row-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          )
        })}
      </ol>
      <h2>Past tests</h2>
      <p className="muted">Jeff’s real tests with his answer keys. Try each question before opening the solution.</p>
      <ol className="unit-list">
        {pastTests.map((t) => (
          <li key={t.id}>
            <Link to={`/tests/${t.id}`} className="unit-row">
              <span className="unit-row-num">T</span>
              <span className="unit-row-title">{t.title}</span>
              <span className="unit-row-note">{t.topics}</span>
              <span className="unit-row-score" />
              <span className="unit-row-arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
      <section className="howto">
        <h2>How to use this</h2>
        <ol>
          <li>Read the lesson. Play every visualizer step by step.</li>
          <li>Try each practice question before opening the solution. Open the hint first.</li>
          <li>Do the quiz. Redo the ones you missed.</li>
          <li>Flashcards every day until the exam.</li>
          <li>Night before: cheat sheets only.</li>
        </ol>
      </section>
    </article>
  )
}

function UnitRedirect() {
  const { slug } = useParams()
  return <Navigate to={`/u/${slug}/lesson`} replace />
}

function UnitPage() {
  const { slug, tab } = useParams()
  const meta = findUnit(slug)
  if (!meta || !TABS.some((t) => t.id === tab)) return <NotFound />
  return (
    <article>
      <h1><span className="h1-num">{meta.num}</span>{meta.title}</h1>
      <p className={`dek ${meta.slug === 'dp' ? 'heavy' : ''}`}>On the exam: {meta.examNote.charAt(0).toLowerCase() + meta.examNote.slice(1)}</p>
      <nav className="tabs" aria-label="Unit sections">
        {TABS.map((t) => (
          <NavLink key={t.id} to={`/u/${meta.slug}/${t.id}`}>{t.label}</NavLink>
        ))}
      </nav>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <UnitBody meta={meta} tab={tab as Tab} />
      </Suspense>
      <footer className="sources">
        <h3>Original material</h3>
        {meta.sources.map((s) => (
          <a key={s.file} href={`./pdf/${s.file}`} target="_blank" rel="noreferrer">
            {s.label} <span className="muted">{s.file}</span>
          </a>
        ))}
      </footer>
    </article>
  )
}

function UnitBody({ meta, tab }: { meta: UnitMeta; tab: Tab }) {
  const content = use(loadUnit(meta))
  switch (tab) {
    case 'lesson':
      return <div className="prose"><content.Lesson /></div>
    case 'practice':
      return <div className="prose"><content.Practice /></div>
    case 'cheatsheet':
      return <div className="prose cheatsheet"><content.Cheatsheet /></div>
    case 'quiz':
      return <Quiz id={meta.slug} questions={content.quiz} />
    case 'cards':
      return <Flashcards id={meta.slug} cards={content.cards} />
  }
}

function TestPage() {
  const { id } = useParams()
  const test = findTest(id)
  if (!test) return <NotFound />
  return (
    <article>
      <h1>{test.title}</h1>
      <p className="dek">{test.topics}</p>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <TestBody test={test} />
      </Suspense>
      <footer className="sources">
        <h3>Original material</h3>
        <a href={`./pdf/tests/${test.pdf}`} target="_blank" rel="noreferrer">
          Jeff’s answer key <span className="muted">{test.pdf}</span>
        </a>
      </footer>
    </article>
  )
}

function TestBody({ test }: { test: PastTest }) {
  const Body = use(loadTest(test))
  return <div className="prose"><Body /></div>
}

function NotFound() {
  return (
    <article className="prose">
      <h1>Not found</h1>
      <p><Link to="/">Back to all units</Link></p>
    </article>
  )
}

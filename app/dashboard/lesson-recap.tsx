'use client'

import { useEffect, useState } from 'react'
import type { LessonRecap } from '../lib/lesson-recap'
import { requestJson } from '../lib/request-deadline'
import styles from './lesson-recap.module.css'

type Outcome = { kind: 'loaded'; recap: LessonRecap } | { kind: 'error' }
const formatDate = (timestamp: string) => new Intl.DateTimeFormat(undefined, {
  weekday: 'short', month: 'short', day: 'numeric',
}).format(new Date(timestamp))

export default function LessonRecapPanel({ childId, revision }: { childId: string; revision: number }) {
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; outcome: Outcome } | null>(null)
  const key = `${childId}:${revision}:${attempt}`
  const outcome = result?.key === key ? result.outcome : null

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    void requestJson<LessonRecap>(`/api/lesson-recap?child=${encodeURIComponent(childId)}`,
      { cache: 'no-store', signal: controller.signal }, 12_000).then(
      recap => { if (!controller.signal.aborted) setResult({ key, outcome: { kind: 'loaded', recap } }) },
      () => { if (!controller.signal.aborted) setResult({ key, outcome: { kind: 'error' } }) },
    )
    return () => controller.abort()
  }, [childId, key, open])

  return <details className={styles.panel} onToggle={e => {
    const next = e.currentTarget.open
    setOpen(next)
    if (next) setAttempt(value => value + 1)
  }}>
    <summary>Lesson recap · Last 7 days</summary>
    {open && <div className={styles.body}>
      {!outcome && <p role="status">Loading completed lessons…</p>}
      {outcome?.kind === 'error' && <>
        <p role="alert">We couldn’t load the recap. Your lesson progress is unchanged.</p>
        <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button>
      </>}
      {outcome?.kind === 'loaded' && <>
        <p className={styles.note}>Shows curriculum goals marked complete in the last seven days.</p>
        {outcome.recap.lessons.length === 0 ? <p>No lessons marked complete in the last seven days.</p> : <>
          <p className={styles.count}>{outcome.recap.truncated ? 'Showing the 50 most recent completions' :
            `${outcome.recap.lessons.length} ${outcome.recap.lessons.length === 1 ? 'goal' : 'goals'} completed`}</p>
          <ol className={styles.list}>
            {outcome.recap.lessons.map(lesson => <li key={lesson.id}>
              <span className={styles.title}>{lesson.title}</span>
              <span className={styles.details}>{lesson.subject} · <time dateTime={lesson.completedAt}>{formatDate(lesson.completedAt)}</time></span>
            </li>)}
          </ol>
          <p className={styles.note}>Ask together: Which lesson would you like to show someone, and why?</p>
        </>}
      </>}
    </div>}
  </details>
}

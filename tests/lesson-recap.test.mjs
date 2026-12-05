import test from 'node:test'
import assert from 'node:assert/strict'
import { recapWindow, RECAP_LIMIT, summariseRecap } from '../app/lib/lesson-recap.ts'

const now = new Date('2026-12-06T15:30:00Z')
const row = (id, completed_at, title = 'Measurement', subject = 'Mathematics') => ({
  concept_id: id, completed_at,
  curriculum_concepts: { concept_name: title, subjects: { name: subject } },
})

test('includes only dated, verified completions within the rolling seven-day window', () => {
  assert.deepEqual(recapWindow(now), { from: '2026-11-29T15:30:00.000Z', through: '2026-12-06T15:30:00.000Z' })
  const recap = summariseRecap([
    row('boundary', '2026-11-29T15:30:00Z'),
    row('recent', '2026-12-06T14:30:00Z', 'A map key', 'Geography'),
    row('stale', '2026-11-29T15:29:59Z'),
    row('future', '2026-12-06T15:30:01Z'),
    row('untimed', null),
    row('not-a-date', 'no date'),
    { ...row('missing', '2026-12-06T14:30:00Z'), curriculum_concepts: null },
  ], now)
  assert.deepEqual(recap.lessons, [
    { id: 'recent', title: 'A map key', subject: 'Geography', completedAt: '2026-12-06T14:30:00.000Z' },
    { id: 'boundary', title: 'Measurement', subject: 'Mathematics', completedAt: '2026-11-29T15:30:00.000Z' },
  ])
  assert.equal(recap.truncated, false)
})

test('returns a truthful empty state and bounds very long recaps', () => {
  assert.deepEqual(summariseRecap([], now).lessons, [])
  const complete = Array.from({ length: RECAP_LIMIT + 1 }, (_, i) => row(String(i), new Date(+now - i * 1000).toISOString()))
  const recap = summariseRecap(complete, now)
  assert.equal(recap.truncated, true)
  assert.equal(recap.lessons.length, RECAP_LIMIT)
  assert.equal(recap.lessons[0].id, '0')
})

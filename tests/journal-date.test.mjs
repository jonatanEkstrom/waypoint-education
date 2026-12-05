import assert from 'node:assert/strict'
import test from 'node:test'
import { journalDate, localDateKey } from '../app/lib/journal-date.ts'

test('stores local calendar dates independent of server timezone and renders ISO days without offsets', () => {
  assert.equal(localDateKey(new Date(2026,11,5,2,30)), '2026-12-05')
  assert.equal(localDateKey(journalDate('2026-12-05','2026-12-04T18:00:00Z')), '2026-12-05')
  assert.equal(journalDate('2026-02-30'), null)
})
test('recovers mixed legacy locale dates without attributing invalid dates to today', () => {
  assert.equal(localDateKey(journalDate('05/12/2026','2026-12-04T20:00:00Z')), '2026-12-05')
  assert.equal(localDateKey(journalDate('12/05/2026','2026-12-05T09:00:00Z')), '2026-12-05')
  assert.equal(localDateKey(journalDate('23/11/2026')), '2026-11-23')
  assert.equal(localDateKey(journalDate('11/23/2026')), '2026-11-23')
  assert.equal(journalDate('5/12/2026'), null)
  assert.equal(journalDate('unknown'), null)
})

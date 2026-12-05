import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldMissionForGoal, placeMissionForGoal } from '../app/lib/server/place-missions.ts'

const profile = { city: 'Stockholm', country: 'Sweden', band: '10-12', goal: 'm1012_unit_conversion', readingLevel: 'fluent' }
const choose = overrides => placeMissionForGoal({ ...profile, ...overrides })

test('uses the saved city and country for the exact existing goal', () => {
  assert.equal(choose({ city: ' STOCKHOLM ', country: 'Sverige' }).id, 'tower-convert')
  assert.equal(choose({ city: 'Visby' }).id, 'wall-convert')
  assert.equal(choose({ city: 'Berlin', country: 'Deutschland' }).id, 'road-convert')
  assert.equal(choose({ city: 'Vang Vieng', country: 'Lao People’s Democratic Republic', band: '7-9', goal: 'm79_place_value_100' }).id, 'river-tens')
  assert.equal(choose({ city: 'Stockholm', country: 'United States' }), null)
  assert.equal(choose({ city: 'Malmö' }), null)
  assert.equal(choose({ city: null }), null)
  assert.equal(choose({ country: null }), null)
  assert.equal(choose({ band: '7-9' }), null)
  assert.equal(choose({ goal: 'm1012_volume' }), null)
  assert.equal(choose({ band: 'constructor', goal: '__proto__' }), null)
})

test('uses an existing objective at all five age bands and adapts reading without changing the solution', () => {
  const goals = [['3-4','m34_long_short'], ['5-6','m56_length'], ['7-9','m79_measure_units'],
    ['10-12','m1012_unit_conversion'], ['13+','hist_13plus_source_claim']]
  const variants = goals.map(([band, goal]) => choose({ band, goal }))
  assert.equal(new Set(variants.map(m => m.id)).size, 5)
  assert.equal(variants[0].readTogether, true)
  assert.equal(variants[1].readTogether, true)
  assert.equal(variants[2].readTogether, false)
  assert.ok(variants[4].relatedSource.url.startsWith('https://'))
  const support = choose({ readingLevel: 'letters' })
  assert.ok(support.readTogether)
  assert.ok(support.reading.length < variants[3].reading.length)
  assert.deepEqual(support.apply, variants[3].apply)
  assert.equal(support.apply.options[support.apply.answer], '15,500 cm')
  for (const mission of variants) {
    assert.ok(!mission.clue.includes(mission.place))
    assert.ok(mission.source.url.startsWith('https://'))
    assert.ok(mission.understand.options[mission.understand.answer])
    assert.ok(mission.apply.options[mission.apply.answer])
  }
})

test('clearly separates factual data and model figures', () => {
  const model = choose({ band: '7-9', goal: 'm79_multiply_2digit' })
  assert.match(model.reading, /model/)
  assert.equal(model.apply.options[model.apply.answer], '72 cm')
  const river = choose({ band: '7-9', goal: 'm79_place_value_100', city: 'Vangvieng', country: 'Laos', readingLevel: 'early' })
  assert.match(river.reading, /pretend/)
  assert.equal(river.apply.options[river.apply.answer], '3 tens and 4 ones')
})

test('a field mission never needs a made-up named place or real measurement', () => {
  const p = { city: 'Åkersberga', country: 'Sweden', goal: 'm1012_area_shapes', band: '10-12', readingLevel: 'early' }
  assert.equal(placeMissionForGoal(p), null)
  const field = fieldMissionForGoal(p)
  assert.ok(field.readTogether)
  assert.match(field.reading, /model pitch, not the real one/)
  assert.match(field.apply, /square metres/)
  assert.equal(fieldMissionForGoal({ ...p, city: null }), null)
  assert.equal(fieldMissionForGoal({ ...p, goal: 'm1012_volume' }), null)
})

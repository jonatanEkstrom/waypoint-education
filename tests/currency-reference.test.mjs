import assert from 'node:assert/strict'
import test from 'node:test'
import { activeCurrencyCodes } from '../app/dashboard/currency-reference.ts'

const at = country => activeCurrencyCodes(country, '2026-12-05')
test('currency follows the exact country selected in onboarding', () => {
  const cases = {
    China: 'CNY', Kina: 'CNY', 'Mainland China': 'CNY', 'Hong Kong': 'HKD', 'Hong Kong SAR, China': 'HKD',
    Macao:'MOP', Taiwan:'TWD', Laos:'LAK', 'Lao People’s Democratic Republic':'LAK',
    Japan:'JPY', 'South Korea':'KRW', Vietnam:'VND', Cambodia:'KHR', Thailand:'THB', Sweden:'SEK',
    Bulgaria:'EUR', Ecuador:'USD', Netherlands:'EUR', Switzerland:'CHF',
    'South Africa':'ZAR', 'Ivory Coast':'XOF', Brazil:'BRL', Mexico:'MXN', India:'INR', Australia:'AUD',
  }
  for (const [country, expected] of Object.entries(cases)) assert.ok(at(country).includes(expected), country)
})
test('does not pretend unknown countries or multi-currency lists are one currency', () => {
  assert.deepEqual(at('Not a place'), [])
  assert.deepEqual(at(null), [])
  assert.deepEqual(at('Antarctica'), [])
  assert.deepEqual(at('constructor'), [])
  const zimbabwe = at('Zimbabwe')
  assert.ok(zimbabwe.includes('ZWG') && zimbabwe.includes('USD'))
  assert.ok(!zimbabwe.includes('ZWL'))
  assert.deepEqual(activeCurrencyCodes('Bulgaria','2025-12-05'), ['BGN'])
})

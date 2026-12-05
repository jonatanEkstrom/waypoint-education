import test from 'node:test'
import assert from 'node:assert/strict'
import { changeOptions, currencies, defaultCurrency, moneyLevel, moneyRound, readSavings, savingsProgress, wholeAmount } from '../app/dashboard/money-model.ts'

test('currency and difficulty match the selected learner', () => {
  assert.equal(defaultCurrency(' Sweden '), 'SEK')
  assert.equal(defaultCurrency('Thailand'), 'THB')
  assert.equal(defaultCurrency('Germany'), 'EUR')
  assert.equal(defaultCurrency('United Kingdom'), 'GBP')
  assert.equal(defaultCurrency(null), 'USD')
  assert.equal(moneyLevel('3-4'), 'starter')
  assert.equal(moneyLevel('5-6'), 'starter')
  assert.equal(moneyLevel('7-9'), 'builder')
  assert.equal(moneyLevel('13+'), 'challenge')
})

test('every question is payable and has one correct change option', () => {
  for (const currency of Object.keys(currencies)) {
    assert.ok(currencies[currency].coins.includes(1))
    for (const level of ['starter', 'builder', 'challenge']) {
      for (let i = 0; i < 12; i++) {
        const { price, paid } = moneyRound(level, i, currency)
        assert.ok(Number.isInteger(price) && price > 0 && paid > price)
        const options = changeOptions(paid - price, i)
        assert.equal(new Set(options).size, 3)
        assert.equal(options.filter(answer => answer === paid - price).length, 1)
      }
    }
  }
})

test('validates whole amounts, stored goals and exact progress', () => {
  assert.equal(wholeAmount(' 15 '), 15)
  assert.equal(wholeAmount(''), null)
  assert.equal(wholeAmount('2.5'), null)
  assert.equal(wholeAmount('1e3'), null)
  assert.equal(wholeAmount('-1'), null)
  assert.equal(wholeAmount('0'), null)
  assert.equal(wholeAmount('0', 0), 0)
  assert.equal(wholeAmount('101', 1, 100), null)
  const goal = { name: 'A superhero costume', target: 100, saved: 29, currency: 'SEK' }
  assert.deepEqual(readSavings(JSON.stringify(goal)), goal)
  assert.equal(readSavings('broken json'), null)
  assert.equal(readSavings(JSON.stringify({ ...goal, currency: '__proto__' })), null)
  assert.equal(readSavings(JSON.stringify({ ...goal, saved: 101 })), null)
  assert.equal(readSavings(JSON.stringify({ ...goal, target: 0 })), null)
  assert.deepEqual(savingsProgress(goal), { remaining: 71, percent: 29 })
  assert.deepEqual(savingsProgress({ ...goal, saved: 100 }), { remaining: 0, percent: 100 })
})

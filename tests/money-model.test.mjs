import test from 'node:test'
import assert from 'node:assert/strict'
import { changeOptions, currencies, currencyForCountry, defaultCurrency, moneyLevel, moneyMission, moneyRound, readSavings, savingsBlocks, savingsProgress, wholeAmount } from '../app/dashboard/money-model.ts'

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
    if (currency !== 'LAK') assert.ok(currencies[currency].coins.includes(1))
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

test('each curriculum age band has a different guided money mission', () => {
  const bands = ['3-4', '5-6', '7-9', '10-12', '13+']
  assert.equal(new Set(bands.map(band => moneyMission(band).title)).size, bands.length)
  assert.equal(moneyMission('7-9').title, 'The superhero shop')
  for (const band of bands) {
    const { steps } = moneyMission(band)
    assert.equal(steps.length, 3)
    for (const step of steps) {
      assert.ok(step.choices[step.answer])
      assert.ok(step.hint && step.explanation)
      assert.ok(step.cards.every(card => card.price > 0))
    }
  }
})

test('saving blocks fill without losing existing goals or rounding up the last block', () => {
  const goal = { name: 'Horse', target: 2000, saved: 500, currency: 'EUR' }
  assert.deepEqual(savingsBlocks(goal), [100, 100, 50, 0, 0, 0, 0, 0, 0, 0])
  assert.deepEqual(savingsBlocks({ ...goal, target: 3, saved: 2 }), [100, 100, 0])
  assert.ok(savingsBlocks({ ...goal, saved: 2000 }).every(n => n === 100))
})

test('Lao kip uses real banknote denominations and no coins', () => {
  assert.equal(defaultCurrency('Laos'), 'LAK')
  assert.equal(defaultCurrency('Lao People’s Democratic Republic'), 'LAK')
  assert.deepEqual(currencies.LAK.coins, [])
  assert.deepEqual(currencies.LAK.notes, [1000, 2000, 5000, 10000, 20000])
  const round = moneyRound('builder', 0, 'LAK')
  assert.equal(round.price, 12000)
  assert.equal(round.paid, 20000)
  assert.deepEqual(changeOptions(round.paid - round.price, 0, 1000), [8000, 10000, 7000])
  assert.ok(readSavings(JSON.stringify({ name: 'Book', currency:'LAK', target: 2_000_000, saved: 10_000 })))
  assert.equal(readSavings('{"name":"Book","currency":"SEK","target":2000000,"saved":10000}'), null)
})

test('local currency matches mainland China without confusing distinct places', () => {
  for (const country of ['China', 'CN', 'CHN', 'Kina', 'Mainland China', 'People’s Republic of China', '中国'])
    assert.equal(currencyForCountry(country), 'CNY')
  for (const country of ['Hong Kong SAR, China', 'Macao', 'Taiwan', 'Unknown', null])
    assert.equal(currencyForCountry(country), null)
  assert.equal(currencyForCountry('Laos'), 'LAK')
  assert.equal(currencyForCountry('US'), 'USD')
  assert.deepEqual(currencies.CNY.notes, [1, 5, 10, 20, 50])
  assert.equal(moneyRound('builder', 0, 'CNY').price, 12)
})

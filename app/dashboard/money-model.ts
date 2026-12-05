export const currencies = {
  SEK: { coins: [1, 2, 5, 10], label: 'Swedish kronor' },
  THB: { coins: [1, 2, 5, 10], label: 'Thai baht' },
  EUR: { coins: [1, 2], label: 'Euros' },
  GBP: { coins: [1, 2], label: 'British pounds' },
  USD: { coins: [1], label: 'US dollars' },
} as const

export type Currency = keyof typeof currencies
export type Level = 'starter' | 'builder' | 'challenge'

export function defaultCurrency(country: string | null): Currency {
  const key = (country ?? '').trim().toLowerCase()
  if (['sweden', 'sverige', 'se'].includes(key)) return 'SEK'
  if (['thailand', 'th'].includes(key)) return 'THB'
  if (['united kingdom', 'great britain', 'uk', 'gb', 'england'].includes(key)) return 'GBP'
  if (['austria','belgium','croatia','cyprus','estonia','finland','france','germany','greece','ireland','italy','latvia','lithuania','luxembourg','malta','netherlands','portugal','slovakia','slovenia','spain'].includes(key)) return 'EUR'
  return 'USD'
}

export function moneyLevel(band: string): Level {
  if (band === '3-4' || band === '5-6') return 'starter'
  if (band === '7-9') return 'builder'
  return 'challenge'
}

const rounds = {
  starter: [{ item: 'a pencil', price: 3, paid: 5 }, { item: 'an apple', price: 4, paid: 5 }, { item: 'a sticker', price: 2, paid: 5 }, { item: 'a toy car', price: 5, paid: 10 }],
  builder: [{ item: 'a costume badge', price: 12, paid: 20 }, { item: 'a notebook', price: 17, paid: 20 }, { item: 'a jump rope', price: 23, paid: 30 }, { item: 'a puzzle', price: 26, paid: 40 }],
  challenge: [{ item: 'a board game', price: 37, paid: 50 }, { item: 'a craft kit', price: 68, paid: 100 }, { item: 'two books', price: 84, paid: 100 }, { item: 'a backpack', price: 126, paid: 150 }],
} satisfies Record<Level, Array<{ item: string; price: number; paid: number }>>

export function moneyRound(level: Level, index: number, currency: Currency) {
  const round = rounds[level][index % rounds[level].length]
  // Whole-dollar prices stay small when the only modelled US coin is the dollar coin.
  if (currency === 'USD') return { ...round, price: Math.min(round.price, level === 'challenge' ? 12 + index % 4 : 5 + index % 4) }
  return round
}

export function changeOptions(change: number, index: number) {
  const choices = [change, change + 2, Math.max(0, change - 1)]
  const offset = index % choices.length
  return [...choices.slice(offset), ...choices.slice(0, offset)]
}

export type Savings = { name: string; target: number; saved: number; currency: Currency }
const MAX_AMOUNT = 100_000

export function wholeAmount(value: string, min = 1, max = MAX_AMOUNT) {
  if (!/^\d{1,6}$/.test(value.trim())) return null
  const parsed = Number(value)
  return parsed >= min && parsed <= max ? parsed : null
}

export function savingsProgress(goal: Savings) {
  return { remaining: Math.max(goal.target - goal.saved, 0), percent: Math.min(100, Math.floor(goal.saved * 100 / goal.target)) }
}

export function readSavings(raw: string | null): Savings | null {
  if (!raw) return null
  try {
    const x = JSON.parse(raw) as Partial<Savings> | null
    if (!x || typeof x.name !== 'string' || !x.name.trim() || x.name.length > 60 ||
      !Number.isSafeInteger(x.target) || Number(x.target) <= 0 || Number(x.target) > MAX_AMOUNT ||
      !Number.isSafeInteger(x.saved) || Number(x.saved) < 0 || Number(x.saved) > Number(x.target) ||
      typeof x.currency !== 'string' || !Object.hasOwn(currencies, x.currency)) return null
    return x as Savings
  } catch { return null }
}

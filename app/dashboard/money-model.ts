export const currencies = {
  SEK: { coins: [1, 2, 5, 10], label: 'Swedish kronor' },
  THB: { coins: [1, 2, 5, 10], label: 'Thai baht' },
  CNY: { coins: [1], notes: [1, 5, 10, 20, 50], label: 'Renminbi (yuan)' },
  LAK: { coins: [], notes: [1000, 2000, 5000, 10000, 20000], label: 'Lao kip' },
  EUR: { coins: [1, 2], label: 'Euros' },
  GBP: { coins: [1, 2], label: 'British pounds' },
  USD: { coins: [1], label: 'US dollars' },
} as const

export type Currency = keyof typeof currencies
export type Level = 'starter' | 'builder' | 'challenge'

export function currencyForCountry(country: string | null): Currency | null {
  const key = (country ?? '').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  if (['china', 'cn', 'chn', 'kina', 'mainland china', 'people s republic of china', 'china mainland', '中国', '中国大陆', '中華人民共和國', '中华人民共和国'].includes(key)) return 'CNY'
  if (['united states', 'united states of america', 'us', 'usa'].includes(key)) return 'USD'
  if (['sweden', 'sverige', 'se'].includes(key)) return 'SEK'
  if (['thailand', 'th'].includes(key)) return 'THB'
  if (['laos', 'la', 'lao pdr', 'lao people s democratic republic', 'lao peoples democratic republic'].includes(key.replace(/[’']/g, ' '))) return 'LAK'
  if (['united kingdom', 'great britain', 'uk', 'gb', 'england'].includes(key)) return 'GBP'
  if (['austria','belgium','croatia','cyprus','estonia','finland','france','germany','greece','ireland','italy','latvia','lithuania','luxembourg','malta','netherlands','portugal','slovakia','slovenia','spain'].includes(key)) return 'EUR'
  return null
}

export function defaultCurrency(country: string | null): Currency {
  return currencyForCountry(country) ?? 'USD'
}

export function moneyLevel(band: string): Level {
  if (band === '3-4' || band === '5-6') return 'starter'
  if (band === '10-12' || band === '13+') return 'challenge'
  return 'builder'
}

const rounds = {
  starter: [{ item: 'a pencil', price: 3, paid: 5 }, { item: 'an apple', price: 4, paid: 5 }, { item: 'a sticker', price: 2, paid: 5 }, { item: 'a toy car', price: 5, paid: 10 }],
  builder: [{ item: 'a costume badge', price: 12, paid: 20 }, { item: 'a notebook', price: 17, paid: 20 }, { item: 'a jump rope', price: 23, paid: 30 }, { item: 'a puzzle', price: 26, paid: 40 }],
  challenge: [{ item: 'a board game', price: 37, paid: 50 }, { item: 'a craft kit', price: 68, paid: 100 }, { item: 'two books', price: 84, paid: 100 }, { item: 'a backpack', price: 126, paid: 150 }],
} satisfies Record<Level, Array<{ item: string; price: number; paid: number }>>

export function moneyRound(level: Level, index: number, currency: Currency) {
  const round = rounds[level][index % rounds[level].length]
  // Whole-dollar prices stay small when the only modelled US coin is the dollar coin.
  if (currency === 'LAK') return { ...round, price: round.price * 1000, paid: round.paid * 1000 }
  if (currency === 'USD') return { ...round, price: Math.min(round.price, level === 'challenge' ? 12 + index % 4 : 5 + index % 4) }
  return round
}

export function changeOptions(change: number, index: number, step = 1) {
  const choices = [change, change + 2 * step, Math.max(0, change - step)]
  const offset = index % choices.length
  return [...choices.slice(offset), ...choices.slice(0, offset)]
}

export type Savings = { name: string; target: number; saved: number; currency: Currency }
const MAX_AMOUNT = 100_000

export function savingsLimit(currency: Currency) { return currency === 'LAK' ? 100_000_000 : MAX_AMOUNT }

export function wholeAmount(value: string, min = 1, max = MAX_AMOUNT) {
  if (!/^\d{1,9}$/.test(value.trim())) return null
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
      !Number.isSafeInteger(x.target) || Number(x.target) <= 0 ||
      !Number.isSafeInteger(x.saved) || Number(x.saved) < 0 || Number(x.saved) > Number(x.target) ||
      typeof x.currency !== 'string' || !Object.hasOwn(currencies, x.currency) || Number(x.target) > savingsLimit(x.currency as Currency)) return null
    return x as Savings
  } catch { return null }
}

type MissionCard = { icon: string; label: string; price: number }
type Mission = {
  prompt: string; cards: MissionCard[]; choices: string[]; answer: number;
  hint: string; explanation: string;
}
const missions = {
  '3-4': {
    title: 'Play shop together',
    intro: 'Pick something from the little shop. Count one counter for each number on the price tag.',
    steps: [
      { prompt: 'Which one costs just 1?', cards: [{ icon: '🍎', label: 'Apple', price: 1 }, { icon: '🧸', label: 'Bear', price: 3 }], choices: ['Apple', 'Bear'], answer: 0, hint: 'Point to the price tags. Can you find the number 1?', explanation: 'The apple costs 1. Put one counter next to it.' },
      { prompt: 'You have 2. Which can you buy?', cards: [{ icon: '🧸', label: 'Bear', price: 3 }, { icon: '🖍️', label: 'Crayon', price: 2 }], choices: ['Bear', 'Crayon'], answer: 1, hint: 'Get two counters. Count them together: one, two.', explanation: 'Two counters pay for the crayon. The bear costs one more.' },
      { prompt: 'Which needs more counters?', cards: [{ icon: '🌟', label: 'Sticker', price: 1 }, { icon: '🚗', label: 'Toy car', price: 4 }], choices: ['Sticker', 'Toy car'], answer: 1, hint: 'Make a row of counters for each price. Which row is longer?', explanation: 'Four counters make a longer row than one. The car costs more.' },
    ],
  },
  '5-6': {
    title: 'Run a pretend shop',
    intro: 'A price tag tells you how much to pay. Try putting buttons or counters on the table as pretend money.',
    steps: [
      { prompt: 'Which costs less?', cards: [{ icon: '✏️', label: 'Pencil', price: 3 }, { icon: '🧩', label: 'Puzzle', price: 5 }], choices: ['Pencil', 'Puzzle'], answer: 0, hint: 'Count out 3 counters and then 5. Which pile is smaller?', explanation: 'Three is less than five, so the pencil costs less.' },
      { prompt: 'You have 5. Can you buy both?', cards: [{ icon: '🌟', label: 'Sticker', price: 2 }, { icon: '🖍️', label: 'Crayon', price: 3 }], choices: ['Yes', 'No'], answer: 0, hint: 'Start with five counters. Move two to the sticker. How many are left for the crayon?', explanation: 'Yes! 2 + 3 = 5. You can buy both and have nothing left over.' },
      { prompt: 'You have 4. How much more do you need?', cards: [{ icon: '🚗', label: 'Toy car', price: 5 }], choices: ['1 more', '2 more'], answer: 0, hint: 'Count on from four to five. How many steps did you take?', explanation: 'Just one step! 4 + 1 = 5.' },
    ],
  },
  '7-9': {
    title: 'The superhero shop',
    intro: 'A price tag shows what it costs. Your money can buy something now, or you can keep it for something you want more.',
    steps: [
      { prompt: 'Both badges look the same. Where do you pay less?', cards: [{ icon: '⭐', label: 'Badge at shop A', price: 8 }, { icon: '⭐', label: 'Badge at shop B', price: 5 }], choices: ['Shop A', 'Shop B'], answer: 1, hint: 'Which number is smaller, 8 or 5?', explanation: 'Shop B costs 5 instead of 8. For the same badge, you keep 3 more: 8 − 5 = 3.' },
      { prompt: 'You have 10. What will it buy?', cards: [{ icon: '⭐', label: 'Badge', price: 5 }, { icon: '😷', label: 'Mask', price: 6 }], choices: ['Both together', 'One, but not both'], answer: 1, hint: 'Add both prices. Start at 6 and count 5 more.', explanation: '5 + 6 = 11. You could buy either one by itself, but you need 1 more to buy both.' },
      { prompt: 'You have 15 saved. You earn 5 for an extra job agreed with a grown-up. What can you afford if you save all 5?', cards: [{ icon: '🦸', label: 'Cape', price: 20 }], choices: ['I can buy the cape', 'I still need 5'], answer: 0, hint: 'Start at 15. Count up five more, one for each bit you earn.', explanation: '15 + 5 = 20. You reached the goal by saving the 5 instead of spending it.' },
    ],
  },
  '10-12': {
    title: 'Plan a day out',
    intro: 'A budget is a plan for your money. Add up the things you want and decide what to keep for later.',
    steps: [
      { prompt: 'Your budget is 50. How much is left if you buy both?', cards: [{ icon: '🎟️', label: 'Ticket', price: 28 }, { icon: '🥪', label: 'Lunch', price: 17 }], choices: ['5 left', '15 left'], answer: 0, hint: 'Add 28 + 17 first. Then count up to 50.', explanation: '28 + 17 = 45, so 50 − 45 = 5 left.' },
      { prompt: 'Which costs less per ride if you will take all three?', cards: [{ icon: '🎠', label: 'One ride', price: 8 }, { icon: '🎢', label: 'Pass for three rides', price: 21 }], choices: ['Three single tickets', 'The pass'], answer: 1, hint: 'Multiply 8 by 3 and compare that total with 21.', explanation: 'Three singles cost 24. The pass costs 21, or 7 per ride, so you save 3 in total.' },
      { prompt: 'You have saved 30 for this. You can put away 10 each week. How many more weeks?', cards: [{ icon: '🛹', label: 'Skateboard', price: 70 }], choices: ['4 weeks', '7 weeks'], answer: 0, hint: 'Start from what you have, not zero. How many jumps of 10 take you from 30 to 70?', explanation: 'You need 40 more. Four weeks of saving 10 gets you there.' },
    ],
  },
  '13+': {
    title: 'Stretch your budget',
    intro: 'A sale sign is not the whole story. Compare the total you will actually pay and leave room for expenses.',
    steps: [
      { prompt: 'Which offer costs less in total if delivery for shop A costs another 12 and shop B includes delivery?', cards: [{ icon: '🎧', label: 'Headphones at shop A', price: 84 }, { icon: '🎧', label: 'Headphones at shop B', price: 92 }], choices: ['Shop A', 'Shop B'], answer: 1, hint: 'Add delivery to the first price before comparing.', explanation: 'Shop A costs 96 delivered. Shop B is 92, so it saves you 4.' },
      { prompt: 'Shop A offers 20% off. Is it cheaper than shop B?', cards: [{ icon: '🎒', label: 'Backpack at shop A before discount', price: 80 }, { icon: '🎒', label: 'Same backpack at shop B', price: 60 }], choices: ['Yes, shop A is cheaper', 'No, shop B is cheaper'], answer: 1, hint: '10% of 80 is 8. Double that to work out the discount.', explanation: '20% of 80 is 16, so shop A costs 64 after the discount. Shop B is still 4 cheaper.' },
      { prompt: 'You have 150 saved and add 25 per week. Can you buy it after two weeks and keep 30 for transport?', cards: [{ icon: '👟', label: 'Trainers', price: 180 }], choices: ['Yes', 'No'], answer: 1, hint: 'Find your balance in two weeks. Then subtract the 30 you need to keep.', explanation: '150 + 25 + 25 = 200. After keeping 30, you can spend 170, so you are 10 short.' },
    ],
  },
} satisfies Record<string, { title: string; intro: string; steps: Mission[] }>

export function moneyMission(band: string): { title: string; intro: string; steps: Mission[] } {
  if (Object.hasOwn(missions, band)) return missions[band as keyof typeof missions]
  return missions['7-9']
}

export function savingsBlocks(goal: Savings) {
  const count = Math.min(10, goal.target)
  // Integer arithmetic divides even large goals into visuals without display rounding errors.
  return Array.from({ length: count }, (_, i) => Math.max(0, Math.min(100,
    Math.floor((goal.saved * count - goal.target * i) * 100 / goal.target))))
}

export function savingExample(currency: Currency) {
  if (currency === 'LAK') return { price: 100_000, earned: 10_000 }
  return currency === 'SEK' || currency === 'THB' ? { price: 100, earned: 10 } : { price: 20, earned: 2 }
}

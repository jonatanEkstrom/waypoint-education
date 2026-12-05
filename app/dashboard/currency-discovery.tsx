'use client'

import { useState } from 'react'
import { currencies, moneyLevel, type Currency } from './money-model'
import styles from './money-practice.module.css'

type Example = {
  small: number
  targets: readonly [number, number, number]
  single: readonly number[]
  type: 'coin' | 'note'
  pieceUnit?: string
  unit: string
  source: string
  clue?: string
}
const examples: Record<Currency, Example> = {
  LAK: { small: 2000, targets: [4000, 10000, 20000], single: [10000, 20000], type: 'note', unit: 'kip',
    source: 'https://kpl.gov.la/asean2024/en/pages/entering-laos.aspx', clue: 'Look for LAK. In this exercise, you count banknotes.' },
  CNY: { small: 5, targets: [10, 20, 50], single: [10, 20, 50], type: 'note', unit: 'yuan',
    source: 'https://www.pbc.gov.cn/en/3688110/3688259/3689032/3709448/3984236/2025080817511329724/2021020518200911862.pdf#page=73',
    clue: 'Look for CNY. The currency’s name is shown separately from its unit, yuan.' },
  SEK: { small: 1, targets: [2, 5, 10], single: [2, 5, 10], type: 'coin', unit: 'kronor', pieceUnit: 'krona',
    source: 'https://www.riksbank.se/en-gb/payments--cash/notes--coins/coins/valid-coins/' },
  THB: { small: 20, targets: [40, 100, 200], single: [100], type: 'note', unit: 'baht',
    source: 'https://www.bot.or.th/en/our-roles/banknotes/History-and-Series-of-Banknote-And-Commemorative/current-series-of-banknotes.html' },
  EUR: { small: 1, targets: [2, 5, 10], single: [2], type: 'coin', unit: 'euros', pieceUnit: 'euro',
    source: 'https://www.ecb.europa.eu/euro/coins/html/index.en.html' },
  GBP: { small: 5, targets: [10, 20, 50], single: [10, 20, 50], type: 'note', unit: 'pounds', pieceUnit: 'pound',
    source: 'https://www.bankofengland.co.uk/banknotes' },
  USD: { small: 1, targets: [2, 5, 10], single: [2, 5, 10], type: 'note', unit: 'dollars', pieceUnit: 'dollar',
    source: 'https://www.uscurrency.gov/denominations' },
}

export default function CurrencyDiscovery({ currency, band, isLocal }: { currency: Currency; band: string; isLocal: boolean }) {
  const level = moneyLevel(band)
  const [named, setNamed] = useState(false)
  const [nameHint, setNameHint] = useState(false)
  const [count, setCount] = useState(0)
  const [result, setResult] = useState('')
  const example = examples[currency]
  const target = example.targets[level === 'starter' ? 0 : level === 'builder' ? 1 : 2]
  const needed = target / example.small
  const options = Object.keys(currencies) as Currency[]
  const distractors = options.filter(code => code !== currency).slice(0, level === 'starter' ? 1 : 2)
  const nameChoices = [...distractors, currency].sort()
  const label = (value: number) => new Intl.NumberFormat('en').format(value)
  function checkCount() {
    if (count === needed) setResult(`Exactly! ${count} × ${label(example.small)} = ${label(target)} ${example.unit}.`)
    else setResult(count < needed ? 'Not enough yet. Try adding another.' : 'That is more than the target. Try one fewer.')
  }

  return <section className={`${styles.game} ${styles.mission}`} aria-label="Discover the currency">
    <p className={styles.kicker}>{isLocal ? 'Money where you are' : 'Currency practice'}</p>
    <h3>Discover the currency</h3>
    <p>{isLocal ? 'What is the money called in your selected country?' : 'What name matches this practice currency?'}</p>
    {level === 'starter' && <p className={styles.note}>Read together, then tap to count.</p>}
    <p><strong>{currency}</strong>{example.clue && <> · {example.clue}</>}</p>
    <div role="group" aria-label="Currency names" className={styles.actions}>
      {nameChoices.map(code => <button type="button" disabled={named} key={code} onClick={() => {
        if (code === currency) setNamed(true)
        else setNameHint(true)
      }}>{currencies[code].label}</button>)}
    </div>
    <p role="status" className={styles.feedback}>{named ? `It is ${currencies[currency].label}.` : nameHint ? 'Try again. Look at the three-letter code.' : ''}</p>
    {named && <>
      <h4>Make the same value</h4>
      <p>How many {label(example.small)}-{example.pieceUnit ?? example.unit} {example.type}s have the same value as {example.single.includes(target) ? `one ${label(target)}-${example.pieceUnit ?? example.unit} ${example.type}` : `${label(target)} ${example.unit}`}?</p>
      {level !== 'starter' && <p className={styles.note}>{level === 'challenge'
        ? 'Work it out with division first. Then use the pieces to check and explain your answer.'
        : 'Count up in equal jumps. Then check that your total matches.'}</p>}
      <p role="status"><strong>{count} × {label(example.small)}</strong> = {label(count * example.small)} {example.unit}</p>
      <div className={styles.actions}>
        <button type="button" className={example.type === 'note' ? styles.banknote : styles.coin} disabled={count >= needed + 2}
          onClick={() => { setCount(n => n + 1); setResult('') }}>Add {label(example.small)} {example.unit} {example.type}</button>
        <button type="button" disabled={count === 0} onClick={() => { setCount(n => n - 1); setResult('') }}>Undo</button>
        <button type="button" className={styles.primary} onClick={checkCount}>Check this amount</button>
      </div>
      <p role="status" className={styles.feedback}>{result}</p>
      <p className={styles.note}>This compares values in one currency, not exchange rates between countries. <a href={example.source} target="_blank" rel="noopener noreferrer">Currency source</a></p>
    </>}
  </section>
}

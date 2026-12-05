'use client'

import { useState, type FormEvent } from 'react'
import styles from './money-practice.module.css'

const names = new Intl.DisplayNames(['en'], { type: 'currency' })
const amounts = new Intl.NumberFormat('en')

function readAmount(text: string) {
  if (!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(text.trim())) return null
  const parts = text.trim().replace(',', '.').split('.')
  const value = Number(parts[0]) * 100 + Number((parts[1] ?? '').padEnd(2, '0'))
  return value > 0 ? value : null
}
export default function CurrencyObservation({ codes, band }: { codes: readonly string[]; band: string }) {
  const [code, setCode] = useState(codes[0])
  const [revealed, setRevealed] = useState(false)
  const [small, setSmall] = useState('')
  const [big, setBig] = useState('')
  const [feedback, setFeedback] = useState('')
  const young = band === '3-4' || band === '5-6'
  function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const a = readAmount(small), b = readAmount(big)
    if (a === null || b === null) return setFeedback('Enter two positive amounts, with at most two decimal places.')
    if (a > b) return setFeedback('Put the smaller value in the first box.')
    const n = Math.floor(b/a), rest = b % a
    setFeedback(rest === 0
      ? `${n} × ${amounts.format(a/100)} = ${amounts.format(b/100)} ${code}.`
      : `${amounts.format(a/100)} fits ${n} times, with ${amounts.format(rest/100)} ${code} left.`)
  }

  return <section className={`${styles.game} ${styles.mission}`} aria-label="Discover the currency">
    <p className={styles.kicker}>Money where you are</p>
    <h3>Discover the currency</h3>
    {codes.length > 1 && <label className={styles.field}>
      More than one currency is listed. Which code do you see?
      <select value={code} onChange={e => { setCode(e.target.value); setFeedback(''); setRevealed(false); setSmall(''); setBig('') }}>
        {codes.map(item=><option key={item}>{item}</option>)}
      </select>
    </label>}
    <p>What name goes with <strong>{code}</strong>? Look together at a price sign, a note or a picture.</p>
    {revealed ? <p role="status"><strong>{names.of(code) ?? code} ({code})</strong></p>
      : <button type="button" onClick={() => setRevealed(true)}>Show the currency name</button>}
    {revealed && <>
      <h4>Compare what you find</h4>
      <p>Use two values you actually see on notes or coins in this currency. The app does not guess which cash is used.</p>
      {young && <p>Grown-up: read the numbers aloud. Count the smaller values together.</p>}
      {!young && <p>Guess how many of the smaller amount fit in the bigger one. Then check.</p>}
      <form className={styles.form} onSubmit={compare}>
        <label className={styles.field}>Smaller value <input required inputMode="decimal" maxLength={12} value={small} onChange={e => { setSmall(e.target.value); setFeedback('') }} /></label>
        <label className={styles.field}>Bigger value <input required inputMode="decimal" maxLength={12} value={big} onChange={e => { setBig(e.target.value); setFeedback('') }} /></label>
        <button type="submit" className={styles.primary}>Compare values</button>
      </form>
      <p role="status" className={styles.feedback}>{feedback}</p>
      <p className={styles.note}>These are values in one currency, not exchange rates. <a href="https://unicode.org/reports/tr35/tr35-numbers.html#Supplemental_Currency_Data" target="_blank" rel="noopener noreferrer">How currency codes are matched</a></p>
    </>}
  </section>
}

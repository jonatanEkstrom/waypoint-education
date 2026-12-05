'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { changeOptions, currencies, defaultCurrency, moneyLevel, moneyMission, moneyRound, readSavings, savingExample, savingsBlocks, savingsLimit, savingsProgress, wholeAmount } from './money-model'
import type { Currency, Savings } from './money-model'
import CurrencyDiscovery from './currency-discovery'
import CurrencyObservation from './currency-observation'
import { activeCurrencyCodes } from './currency-reference'
import styles from './money-practice.module.css'

type Mode = 'currency' | 'mission' | 'pay' | 'change' | 'save'
const modes: { id: Mode; name: string }[] = [
  { id: 'currency', name: 'Discover the currency' }, { id: 'mission', name: 'Money mission' }, { id: 'pay', name: 'Pay with coins' }, { id: 'change', name: 'Find the change' }, { id: 'save', name: 'My savings goal' },
]

export default function MoneyPractice({ band, country, storageKey }: { band: string; country: string | null; storageKey: string }) {
  const codes = activeCurrencyCodes(country)
  const local = codes.length === 1 && Object.hasOwn(currencies, codes[0]) ? codes[0] as Currency : null
  const [mode, setMode] = useState<Mode>('currency')
  const [currency, setCurrency] = useState<Currency | null>(local)
  const selectedCurrency = currency ?? defaultCurrency(country)
  const noteCurrency = selectedCurrency === 'LAK' || selectedCurrency === 'CNY'
  const showPicker = mode !== 'save' && (mode !== 'currency' || codes.length === 0)
  const [goal, setGoal] = useState<Savings | null>(() => {
    try { return readSavings(window.localStorage.getItem(storageKey)) } catch { return null }
  })
  const level = moneyLevel(band)
  return <div className={styles.content}>
    <p>Play shop, make choices and save for something you want.</p>
    {level === 'starter' && <p className={styles.note}>Grown-up: read the question together. Try using real money or pretend counters.</p>}
    <div role="group" aria-label="Money activities" className={styles.actions}>
      {modes.map(({ id, name }) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{id === 'pay' && noteCurrency ? 'Pay with notes' : name}</button>)}
    </div>
    {!currency && mode !== 'save' && (mode !== 'currency' || codes.length === 0) && <p className={styles.note}>
      {codes.length ? 'Choose a practice currency for this shop. This does not change your country’s currency.' :
        'No local currency could be matched. Choose a currency for practice, or check the country saved in the learner profile.'}
    </p>}
    {showPicker && <label className={styles.field}>
      Practice currency
      <select value={currency ?? ''} onChange={e => setCurrency(e.target.value as Currency)}>
        {!currency && <option value="" disabled>Select a currency</option>}
        {Object.entries(currencies).map(([code, item]) => <option key={code} value={code}>{item.label} ({code})</option>)}
      </select>
    </label>}
    {mode === 'save'
      ? <SavingsGame currency={selectedCurrency} level={level} goal={goal} onGoal={setGoal} storageKey={storageKey} />
      : mode === 'currency' && !local && codes.length > 0
        ? <CurrencyObservation key={`${band}:${codes.join(',')}`} codes={codes} band={band} />
        : mode === 'currency' && (local || currency)
          ? <CurrencyDiscovery key={`${band}:${local ?? currency}`} band={band} currency={local ?? selectedCurrency} isLocal={!!local} />
          : !currency ? null
          : mode === 'mission' ? <MoneyMission key={`${band}:${currency}`} band={band} currency={currency} onSave={() => setMode('save')} />
          : mode === 'pay' || mode === 'change' ? <ShopGame key={`${mode}:${currency}`} mode={mode} level={level} currency={currency} /> : null}
  </div>
}

function MoneyMission({ band, currency, onSave }: { band: string; currency: Currency; onSave: () => void }) {
  const mission = moneyMission(band)
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(false)
  const [hint, setHint] = useState(false)
  const [attempt, setAttempt] = useState(false)
  const step = mission.steps[index]
  const stepTitle = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (index > 0) stepTitle.current?.focus() }, [index])
  function advance(next: number) {
    setIndex(next); setCorrect(false); setHint(false); setAttempt(false)
  }
  return <section className={`${styles.game} ${styles.mission}`} aria-label="Money mission">
    <p className={styles.kicker}>Money mission</p>
    <h3>{mission.title}</h3>
    <p>{mission.intro}</p>
    {currency === 'LAK' && <p className={styles.note}>In this pretend shop, every money amount is in thousands of Lao kip. For example, 5 means 5,000 kip.</p>}
    {step ? <>
      <p className={styles.kicker}>Step {index + 1} of {mission.steps.length}</p>
      <h4 tabIndex={-1} ref={stepTitle}>{step.prompt}</h4>
      <ul className={styles.priceCards}>
        {step.cards.map(card => <li key={card.label}>
          <span className={styles.illustration} aria-hidden="true">{card.icon}</span>
          <span>{card.label}</span><strong>{card.price} {currency === 'LAK' ? 'thousand kip' : currency}</strong>
        </li>)}
      </ul>
      <div className={styles.actions} role="group" aria-label="Choose your answer">
        {step.choices.map((choice, i) => <button type="button" key={choice} disabled={correct}
          onClick={() => { if (i === step.answer) setCorrect(true); else { setAttempt(true); setHint(true) } }}>{choice}</button>)}
        {!correct && !hint && <button type="button" onClick={() => setHint(true)}>Show a hint</button>}
      </div>
      <div aria-live="polite" className={styles.explain}>
        {correct ? <p><strong>You got it!</strong> {step.explanation}</p>
          : hint && <p>{attempt && <strong>Try another way. </strong>}{step.hint}</p>}
      </div>
      {correct && <button type="button" className={styles.primary} onClick={() => advance(index + 1)}>
        {index + 1 === mission.steps.length ? 'Finish mission' : 'Next step'}
      </button>}
    </> : <>
      <h4 tabIndex={-1} ref={stepTitle}>Mission complete!</h4>
      <p>Try choosing something to save for with a grown-up. Look at two prices and make a plan together.</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={onSave}>Try a savings goal</button>
        <button type="button" onClick={() => advance(0)}>Play again</button>
      </div>
    </>}
  </section>
}

function ShopGame({ mode, level, currency }: { mode: 'pay' | 'change'; level: ReturnType<typeof moneyLevel>; currency: Currency }) {
  const [index, setIndex] = useState(0)
  const [coins, setCoins] = useState<number[]>([])
  const [feedback, setFeedback] = useState('')
  const [correct, setCorrect] = useState(false)
  const { item, price, paid } = moneyRound(level, index, currency)
  const change = paid - price
  const total = coins.reduce((sum, coin) => sum + coin, 0)
  const usesNotes = currency === 'LAK' || currency === 'CNY'
  const piece = usesNotes ? 'note' : 'coin'
  const options = changeOptions(change, index, currency === 'LAK' ? 1000 : 1)
  const denominations = currency === 'LAK' || currency === 'CNY' ? currencies[currency].notes : currencies[currency].coins
  const maxCoins = price + (currency === 'LAK' ? 20_000 : 10)
  const amountLabel = (amount: number) => usesNotes ? amount.toLocaleString('en-US') : amount

  function checkPrice() {
    if (total === price) {
      setCorrect(true)
      setFeedback(`Exactly right! You paid ${amountLabel(price)} ${currency}.`)
    } else {
      setFeedback(total < price
        ? `You need ${amountLabel(price - total)} ${currency} more.`
        : `That is ${amountLabel(total - price)} ${currency} too much. Remove a ${piece} and try again.`)
    }
  }

  function checkChange(choice: number) {
    if (choice === change) {
      setCorrect(true)
      setFeedback(`Exactly right! ${amountLabel(price)} + ${amountLabel(change)} = ${amountLabel(paid)}.`)
    } else setFeedback(`Try again. Count up from ${amountLabel(price)} to ${amountLabel(paid)}, or subtract ${amountLabel(price)} from ${amountLabel(paid)}.`)
  }

  function next() {
    setIndex(n => n + 1)
    setCoins([])
    setFeedback('')
    setCorrect(false)
  }

  return <div className={styles.game}>
    <h3>{mode === 'pay' ? 'At the little shop' : 'What is your change?'}</h3>
    <p>{mode === 'pay'
      ? <>Buy {item} for <strong>{amountLabel(price)} {currency}</strong>.</>
      : <>You buy {item} for <strong>{amountLabel(price)} {currency}</strong> and pay with <strong>{amountLabel(paid)} {currency}</strong>. How much comes back?</>}</p>
    {mode === 'pay' ? <>
      <div className={styles.actions} role="group" aria-label={usesNotes ? "Add notes" : "Add coins"}>
        {denominations.map(coin => <button disabled={correct || total >= maxCoins} key={coin} type="button" className={usesNotes ? styles.banknote : styles.coin} aria-label={`Add ${amountLabel(coin)} ${currency} ${piece}`} onClick={() => { setCoins(items => [...items, coin]); setFeedback('') }}>{amountLabel(coin)}<small>{currency}</small></button>)}
      </div>
      <p role="status">On the counter: <strong>{amountLabel(total)} {currency}</strong>{coins.length > 0 && <span className={styles.note}> ({denominations.filter(coin => coins.includes(coin)).map(coin => `${coins.filter(value => value === coin).length}×${amountLabel(coin)}`).join(' + ')})</span>}</p>
      <div className={styles.actions}>
        <button type="button" disabled={correct || coins.length === 0} onClick={() => { setCoins(items => items.slice(0, -1)); setFeedback('') }}>Undo {piece}</button>
        <button type="button" disabled={correct || coins.length === 0} onClick={() => { setCoins([]); setFeedback('') }}>Clear {piece}s</button>
        <button type="button" className={styles.primary} disabled={correct || total === 0} onClick={checkPrice}>Check payment</button>
      </div>
    </> :
      <div className={styles.actions} role="group" aria-label="Possible amounts of change">
        {options.map(option => <button key={option} type="button" disabled={correct} onClick={() => checkChange(option)}>{amountLabel(option)} {currency}</button>)}
      </div>}
    <p className={styles.feedback} role="status">{feedback}</p>
    {correct && <button className={styles.primary} type="button" onClick={next}>Next question</button>}
  </div>
}

function SavingsGame({ currency, level, goal, onGoal, storageKey }: { currency: Currency; level: ReturnType<typeof moneyLevel>; goal: Savings | null; onGoal: (goal: Savings | null) => void; storageKey: string }) {
  const [item, setItem] = useState('')
  const [target, setTarget] = useState('')
  const [starting, setStarting] = useState('')
  const [add, setAdd] = useState('')
  const [chosenCurrency, setChosenCurrency] = useState(currency)
  const [error, setError] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [resetting, setResetting] = useState(false)

  function store(next: Savings | null) {
    try {
      if (next) window.localStorage.setItem(storageKey, JSON.stringify(next))
      else window.localStorage.removeItem(storageKey)
      setStorageError(false)
    } catch { setStorageError(true) }
    onGoal(next)
  }

  function start(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const limit = savingsLimit(chosenCurrency)
    const price = wholeAmount(target, 1, limit)
    const already = wholeAmount(starting || '0', 0, limit)
    if (!item.trim() || price === null || already === null || already > price) {
      setError('Enter a name and a whole-number price. Money already saved cannot exceed the price.')
      return
    }
    store({ name: item.trim(), target: price, saved: already, currency: chosenCurrency })
    setError('')
  }

  function deposit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!goal) return
    const amount = wholeAmount(add, 1, goal.target - goal.saved)
    if (amount === null) { setError('Enter a whole amount up to the amount left to save.'); return }
    store({ ...goal, saved: goal.saved + amount })
    setAdd('')
    setError('')
  }

  const progress = goal ? savingsProgress(goal) : null
  const example = savingExample(currency)
  const getStarted = level !== 'challenge'
  return <div className={styles.game}>
    <h3>Save for something you want</h3>
    {getStarted && <p>Pick something you want. Ask a grown-up what it costs and agree on one way to save, like putting aside some pocket money or doing an extra job together.</p>}
    <p className={styles.note}>Your goal stays in this browser. This is not a bank account.</p>
    {!goal || !progress ? <form onSubmit={start} className={styles.form}>
      {getStarted && <button type="button" onClick={() => {
        setItem('Superhero cape'); setTarget(String(example.price)); setStarting(String(example.earned)); setChosenCurrency(currency); setError('')
      }}>Fill in a practice example</button>}
      <label className={styles.field}>What are you saving for?
        <input required maxLength={60} value={item} onChange={e => setItem(e.target.value)} placeholder="A superhero costume" />
      </label>
      <div className={styles.fields}>
        <label className={styles.field}>Price <input required inputMode="numeric" maxLength={chosenCurrency === 'LAK' ? 9 : 6} value={target} onChange={e => setTarget(e.target.value)} /></label>
        <label className={styles.field}>Already saved <input inputMode="numeric" maxLength={chosenCurrency === 'LAK' ? 9 : 6} value={starting} onChange={e => setStarting(e.target.value)} placeholder="0" /></label>
      </div>
      <label className={styles.field}>Savings currency
        <select value={chosenCurrency} onChange={e => setChosenCurrency(e.target.value as Currency)}>
          {Object.keys(currencies).map(code => <option key={code}>{code}</option>)}
        </select>
      </label>
      <button type="submit" className={styles.primary}>Create goal</button>
    </form> : <>
      <h4>{goal.name}</h4>
      {getStarted
        ? <div className={styles.blocks} aria-hidden="true">
            {savingsBlocks(goal).map((fill, i) => <span key={i}><span style={{ width: `${fill}%` }} /></span>)}
          </div>
        : <progress aria-label="Savings progress" value={goal.saved} max={goal.target} />}
      <p role="status"><strong>{goal.saved} of {goal.target} {goal.currency}</strong> saved{!getStarted && ` (${progress.percent}%)`}. {progress.remaining > 0 ? `${progress.remaining} ${goal.currency} to go.` : 'You reached your goal!'}</p>
      {progress.remaining > 0 && <form onSubmit={deposit} className={styles.form}>
        <label className={styles.field}>Amount to add ({goal.currency})
          <input required inputMode="numeric" maxLength={goal.currency === 'LAK' ? 9 : 6} value={add} onChange={e => setAdd(e.target.value)} />
        </label>
        {getStarted && <p className={styles.note}>Add only what you actually put aside. Watch the blocks fill as you get closer.</p>}
        <button type="submit" className={styles.primary}>Add to savings</button>
      </form>}
      {resetting ? <div className={styles.actions}>
        <button type="button" onClick={() => { store(null); setResetting(false); setAdd(''); setError(''); setItem(''); setTarget(''); setStarting('') }}>Delete this goal</button>
        <button type="button" onClick={() => setResetting(false)}>Keep my goal</button>
      </div> : <button type="button" onClick={() => setResetting(true)}>Start a different goal</button>}
    </>}
    {error && <p role="alert">{error}</p>}
    {storageError && <p role="alert">This browser could not save your changes. They may be lost when you leave.</p>}
  </div>
}

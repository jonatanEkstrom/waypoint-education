'use client'

import { useState } from 'react'
import type { FieldMission, PlaceMission } from '../lib/server/place-missions'
import styles from './place-mission.module.css'

export default function PlaceMissionCard({ mission }: { mission: PlaceMission }) {
  const [found, setFound] = useState(false)
  const [nameHint, setNameHint] = useState(false)
  const [understood, setUnderstood] = useState(false)
  const options = mission.id.length % 2
    ? [mission.alternatives[0], mission.place, mission.alternatives[1]]
    : [mission.alternatives[0], mission.alternatives[1], mission.place]

  return <details className={styles.card}>
    <summary>
      <span className={styles.kicker}>Explore your area</span>
      <span className={styles.title}>Place mission: Follow the clue</span>
    </summary>
    <div className={styles.body}>
      {mission.readTogether && <p className={styles.note}>Read aloud together. The learner can point to or say an answer.</p>}
      <div className={styles.step}>
        <h4>1. Find the place</h4>
        <p>{mission.clue}</p>
        <div className={styles.options} role="group" aria-label="Find the place">
          {options.map(option => <button type="button" key={option} disabled={found} onClick={() => {
            if (option === mission.place) { setFound(true); setNameHint(false) } else setNameHint(true)
          }}>{option}</button>)}
        </div>
        <p className={styles.feedback} role="status">{!found && nameHint ? 'Not quite. Read the clue again and look for the detail that narrows it down.' : ''}</p>
        {!found && nameHint && <button type="button" onClick={() => setFound(true)}>Show the place</button>}
        {found && <div className={styles.reveal} role="status">
          <strong>{mission.place}</strong>
          <p>{mission.context}</p>
        </div>}
      </div>
      {found && <>
        <div className={styles.step}>
          <h4>2. Read and look for evidence</h4>
          <p>{mission.reading}</p>
          <MissionQuestion question={mission.understand} onCorrect={() => setUnderstood(true)} />
        </div>
        {understood && <div className={styles.step}>
          <h4>3. Use what you found</h4>
          <MissionQuestion question={mission.apply} practice={mission.tryIt} />
        </div>}
        <p className={styles.note}>Source: <a href={mission.source.url} target="_blank" rel="noopener noreferrer">{mission.source.title}</a>
          {mission.relatedSource && <> · <a href={mission.relatedSource.url} target="_blank" rel="noopener noreferrer">{mission.relatedSource.title}</a></>}
        </p>
      </>}
    </div>
  </details>
}

function MissionQuestion({ question, onCorrect, practice }: {
  question: PlaceMission['understand']; onCorrect?: () => void; practice?: string;
}) {
  const [state, setState] = useState<'ready' | 'hint' | 'correct'>('ready')
  return <>
    <p><strong>{question.prompt}</strong></p>
    <div className={styles.options} role="group" aria-label={question.prompt}>
      {question.options.map((option, i) => <button key={option} type="button" disabled={state === 'correct'}
        onClick={() => {
          if (i === question.answer) { setState('correct'); onCorrect?.() } else setState('hint')
        }}>{option}</button>)}
      {state === 'ready' && <button type="button" onClick={() => setState('hint')}>Show a hint</button>}
    </div>
    <p className={styles.feedback} role="status">
      {state === 'hint' ? question.hint : state === 'correct' ? question.why : ''}
    </p>
    {state === 'correct' && practice && <p className={styles.reveal}><strong>Try it: </strong>{practice}</p>}
  </>
}

export function FieldMissionCard({ mission }: { mission: FieldMission }) {
  return <details className={styles.card}>
    <summary>
      <span className={styles.kicker}>Explore your area</span>
      <span className={styles.title}>Place mission: Find your own example</span>
    </summary>
    <div className={styles.body}>
      {mission.readTogether && <p className={styles.note}>Read aloud together. The learner can point to or say an answer.</p>}
      <div className={styles.step}><h4>1. Find the place</h4><p>{mission.reading}</p></div>
      <div className={styles.step}><h4>2. Read and look for evidence</h4><p>{mission.understand}</p></div>
      <div className={styles.step}><h4>3. Use what you found</h4><p>{mission.apply}</p></div>
      <p className={styles.note}>A photo, drawing or map works too. You do not need to travel.</p>
    </div>
  </details>
}

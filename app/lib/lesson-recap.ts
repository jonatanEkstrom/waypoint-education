const DAY_MS = 24 * 60 * 60 * 1000
export const RECAP_LIMIT = 50

export type RecapRow = {
  concept_id: string
  completed_at: string | null
  curriculum_concepts: { concept_name: string; subjects: { name: string } | null } | null
}

export type LessonRecap = {
  from: string
  through: string
  truncated: boolean
  lessons: { id: string; title: string; subject: string; completedAt: string }[]
}

export function recapWindow(now: Date) {
  return {
    from: new Date(now.getTime() - 7 * DAY_MS).toISOString(),
    through: now.toISOString(),
  }
}

export function summariseRecap(rows: RecapRow[], now: Date): LessonRecap {
  const window = recapWindow(now)
  const from = Date.parse(window.from), through = Date.parse(window.through)
  const lessons: LessonRecap['lessons'] = []
  for (const row of rows) {
    const completedMs = row.completed_at ? Date.parse(row.completed_at) : NaN
    const title = row.curriculum_concepts?.concept_name?.trim()
    const subject = row.curriculum_concepts?.subjects?.name?.trim()
    if (!Number.isFinite(completedMs) || completedMs < from || completedMs > through || !title || !subject) continue
    lessons.push({ id: row.concept_id, title, subject, completedAt: new Date(completedMs).toISOString() })
  }
  lessons.sort((a, b) => b.completedAt.localeCompare(a.completedAt) || a.id.localeCompare(b.id))
  return { ...window, truncated: lessons.length > RECAP_LIMIT, lessons: lessons.slice(0, RECAP_LIMIT) }
}

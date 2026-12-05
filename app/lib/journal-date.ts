// Calendar dates belong to the day the travelling learner saw, not UTC.
export function localDateKey(date = new Date()): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => String(part).padStart(index ? 2 : 4, '0')).join('-')
}

function dateParts(year: number, month: number, day: number): Date | null {
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null
  const value = new Date(year, month - 1, day)
  return value.getFullYear() === year && value.getMonth() + 1 === month && value.getDate() === day ? value : null
}

export function journalDate(value: string | null | undefined, createdAt?: string | null): Date | null {
  const dateText = value?.trim() ?? ''
  const iso = dateText.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) {
    const date = dateParts(Number(iso[1]), Number(iso[2]), Number(iso[3]))
    if (date) return date
  }
  const created = createdAt ? new Date(createdAt) : null
  const savedTime = created && Number.isFinite(created.getTime()) ? created : null
  const legacy = dateText.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})\.?$/)
  if (legacy) {
    const [a, b, year] = legacy.slice(1).map(Number)
    const dayFirst = dateParts(year, b, a)
    const monthFirst = dateParts(year, a, b)
    if (!monthFirst || !dayFirst) {
      if (dayFirst || monthFirst) return dayFirst ?? monthFirst
    } else if (dayFirst.getTime() === monthFirst.getTime()) {
      return dayFirst
    } else if (savedTime) {
      const utcDay = Date.UTC(savedTime.getUTCFullYear(), savedTime.getUTCMonth(), savedTime.getUTCDate())
      const gap = (date: Date) => Math.abs(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - utcDay)
      if (gap(dayFirst) < gap(monthFirst)) return dayFirst
      if (gap(monthFirst) < gap(dayFirst)) return monthFirst
    }
  }
  return savedTime ? dateParts(savedTime.getFullYear(), savedTime.getMonth() + 1, savedTime.getDate()) : null
}

export function formatJournalDate(value: string | null | undefined, createdAt?: string | null): string {
  const parsed = journalDate(value, createdAt)
  return parsed ? parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : value || 'Date not recorded'
}

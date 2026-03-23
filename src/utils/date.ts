export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function getToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function getDaysDiff(dateStr: string): number {
  const today = getToday()
  const target = parseLocalDate(dateStr)
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export interface DueDateDisplay {
  label: string
  variant: 'normal' | 'today' | 'overdue' | 'overdue-severe'
}

export function getDueDateDisplay(dueDate: string): DueDateDisplay {
  const diff = getDaysDiff(dueDate)

  if (diff === 0) {
    return { label: 'Due Today', variant: 'today' }
  }

  if (diff < -7) {
    return { label: `${Math.abs(diff)}d overdue`, variant: 'overdue-severe' }
  }

  if (diff < 0) {
    return { label: dueDate, variant: 'overdue' }
  }

  return { label: dueDate, variant: 'normal' }
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

export function formatDateShort(dateStr: string): string {
  const d = parseLocalDate(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

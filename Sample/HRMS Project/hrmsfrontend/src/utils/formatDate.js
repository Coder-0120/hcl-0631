export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date)
}

export function monthName(month) {
  const value = Number(month)
  return value >= 1 && value <= 12
    ? new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date(2000, value - 1, 1))
    : String(month ?? '—')
}

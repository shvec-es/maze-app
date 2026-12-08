export const NOT_AVAILABLE = 'Not available'

export function formatYears({ premiered, ended, status }) {
  const start = premiered?.slice(0, 4)
  const end = ended?.slice(0, 4)

  if (!start) return NOT_AVAILABLE
  if (end) return end === start ? start : `${start} – ${end}`
  if (status === 'Running') return `${start} – present`
  return start
}

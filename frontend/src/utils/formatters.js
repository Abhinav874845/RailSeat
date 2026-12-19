export function formatCurrency(amount) {
  const num = Number(amount ?? 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num)
}

export function formatTime(timeStr) {
  if (!timeStr) return '--:--'
  return timeStr.slice(0, 5)
}

export function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return '--'
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hrs}h ${mins.toString().padStart(2, '0')}m`
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function getTomorrowIsoDate() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

export function getTodayIsoDate() {
  return new Date().toISOString().split('T')[0]
}

export function getMaxBookingIsoDate() {
  const d = new Date()
  d.setDate(d.getDate() + 120)
  return d.toISOString().split('T')[0]
}

export const BERTH_TYPE_LABELS = {
  LB: 'Lower Berth',
  MB: 'Middle Berth',
  UB: 'Upper Berth',
  SL: 'Side Lower',
  SU: 'Side Upper',
  WS: 'Window Seat',
  MS: 'Middle Seat',
  AS: 'Aisle Seat',
}

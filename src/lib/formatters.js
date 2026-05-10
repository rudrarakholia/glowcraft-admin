export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount ?? 0)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr))
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(dateStr))
}

export function normalizePhone(raw) {
  const digits = (raw ?? '').replace(/\D/g, '')
  if (digits.length === 10) return '91' + digits
  return digits
}

export function displayPhone(normalized) {
  if (!normalized) return ''
  if (normalized.startsWith('91') && normalized.length === 12) {
    const n = normalized.slice(2)
    return `+91 ${n.slice(0, 5)} ${n.slice(5)}`
  }
  return normalized
}

export function formatStock(stock) {
  return stock === 1 ? '1 bar' : `${stock} bars`
}

const CHANNELS = {
  walk_in: 'Walk-in',
  wedding: 'Wedding',
  gift: 'Gift',
  corporate: 'Corporate',
  baby_shower: 'Baby Shower',
  other: 'Other',
}

export function formatChannel(ch) {
  return CHANNELS[ch] ?? ch
}

const CATEGORIES = {
  wedding: 'Wedding',
  baby_shower: 'Baby Shower',
  corporate: 'Corporate',
  gift: 'Gift',
  other: 'Other',
}

export function formatCategory(cat) {
  return CATEGORIES[cat] ?? cat
}

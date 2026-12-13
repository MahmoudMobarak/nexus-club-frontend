import { ALLOWED_DOMAINS } from './constants'

export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

export function schoolEmailProblem(email) {
  const value = normalizeEmail(email)
  if (!value) return 'Enter your school email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.'
  if (ALLOWED_DOMAINS.length === 0) return ''
  const domain = value.split('@')[1]
  const ok = ALLOWED_DOMAINS.some((d) => domain === d || domain.endsWith('.' + d))
  return ok ? '' : `Use your school email (@${ALLOWED_DOMAINS[0]}).`
}

export function isSchoolEmail(email) {
  return schoolEmailProblem(email) === ''
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** Format an ISO date (YYYY-MM-DD) without timezone drift. */
export function formatDate(value) {
  if (!value) return 'Date to be confirmed'
  const raw = String(value)
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (match) {
    const [, y, m, d] = match
    return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`
  }
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return raw
  return `${parsed.getDate()} ${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}`
}

export function formatDateShort(value) {
  if (!value) return '—'
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (match) {
    const [, y, m, d] = match
    return `${String(d).padStart(2, '0')} ${MONTHS[Number(m) - 1].slice(0, 3)} ${y}`
  }
  return value
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = value?.toDate ? value.toDate() : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${String(
    date.getHours(),
  ).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function todayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10)
}

export function isUpcoming(event) {
  return event?.date ? String(event.date) >= todayISO() : false
}

export function sortEvents(events = []) {
  return [...events].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
}

export function initials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase()
}

export function splitLines(text = '') {
  return String(text)
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[-•]\s*/, ''))
    .filter(Boolean)
}

export function remainingSpots(event) {
  if (!event?.capacity) return null
  const used = Number(event.registrationCount || 0)
  return Math.max(0, Number(event.capacity) - used)
}

export function eventTypeLabel(type) {
  const map = {
    workshop: 'Workshop',
    programme: 'Programme',
    competition: 'Competition',
    club: 'Club event',
    showcase: 'Showcase',
  }
  return map[type] || 'Event'
}

export function downloadCsv(filename, rows) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const csv = rows.map((row) => row.map(escape).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function sortByDateDesc(items = [], field = 'date') {
  return [...items].sort((a, b) => String(b[field] || '').localeCompare(String(a[field] || '')))
}

/* --------------------------------------------------------------- photos */

/** Safeguarding limits for every uploaded club photo. */
export const PHOTO_LIMITS = {
  types: ['image/jpeg', 'image/png', 'image/webp'],
  typeLabel: 'JPG, PNG or WebP',
  maxInputBytes: 5 * 1024 * 1024,
  maxStoredBytes: 300 * 1024,
  maxDimension: 1600,
}

export function photoFileProblem(file) {
  if (!file) return 'Choose a photo file first.'
  if (!PHOTO_LIMITS.types.includes(file.type)) {
    return `Use a ${PHOTO_LIMITS.typeLabel} file.`
  }
  if (file.size > PHOTO_LIMITS.maxInputBytes) {
    const mb = Math.round((file.size / (1024 * 1024)) * 10) / 10
    return `This photo is ${mb} MB. Use a file under 5 MB.`
  }
  return ''
}

export function dataUrlBytes(dataUrl = '') {
  const base64 = String(dataUrl).split(',')[1] || ''
  return Math.round((base64.length * 3) / 4)
}

/**
 * Read a photo file, shrink it and return a JPEG data URL that fits in one
 * Firestore document. The school approval check happens before this call.
 */
export function readPhotoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The file could not be read. Try another photo.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('This file is not a readable image.'))
      image.onload = () => {
        const scale = Math.min(
          1,
          PHOTO_LIMITS.maxDimension / Math.max(image.width, image.height),
        )
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)

        let quality = 0.85
        let dataUrl = canvas.toDataURL('image/jpeg', quality)
        while (dataUrlBytes(dataUrl) > PHOTO_LIMITS.maxStoredBytes && quality > 0.4) {
          quality -= 0.1
          dataUrl = canvas.toDataURL('image/jpeg', quality)
        }
        const bytes = dataUrlBytes(dataUrl)
        if (bytes > PHOTO_LIMITS.maxStoredBytes) {
          reject(new Error('This photo is still too large. Use a smaller photo.'))
          return
        }
        resolve({ dataUrl, bytes, width: canvas.width, height: canvas.height })
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

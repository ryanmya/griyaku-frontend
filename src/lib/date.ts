export function countNights(checkIn: Date, checkOut: Date) {
  return Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)) //from millis into nights
}

export function toDateParam(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return y + "-" + m + "-" + d
}

const rangeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

// "20 Des 2026"
export function formatDate(date: Date) {
  return rangeFormatter.format(date)
}

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

// "16 Des 14:42" (id-ID writes "14.42"; swapped to ":" to match the design)
export function formatDateTime(date: Date) {
  return dateTimeFormatter
    .format(date)
    .replace(",", "")
    .replace(/(\d{2})\.(\d{2})$/, "$1:$2")
}

// Collapses shared parts automatically:
// "20–25 Des 2026", "28 Nov – 3 Des 2026", "28 Des 2026 – 2 Jan 2027"
export function formatDateRange(start: Date, end: Date) {
  return rangeFormatter.formatRange(start, end)
}

export function formatDuration(ms: number) {
  const totalSec = Math.floor(ms / 1000)
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0")
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0")
  const s = String(totalSec % 60).padStart(2, "0")
  return h + ":" + m + ":" + s
}

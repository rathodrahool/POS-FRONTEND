/**
 * Format a Date or ISO string to a readable date string.
 * e.g. "2026-07-11" → "11 Jul 2026"
 */
export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

/**
 * Format a Date or ISO string to time only.
 * e.g. "2026-07-11T14:30:00" → "2:30 PM"
 */
export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(date));
}

/**
 * Format a Date or ISO string to date + time.
 * e.g. "11 Jul 2026, 2:30 PM"
 */
export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(date));
}

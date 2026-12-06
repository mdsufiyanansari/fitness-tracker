/**
 * Local-timezone safe date utilities for FitTrack Pro.
 */

export function toLocalISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return toLocalISODate(new Date());
}

export function getOffsetDateISO(daysOffset = 0, baseDate = new Date()) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + daysOffset);
  return toLocalISODate(d);
}

export function parseISODate(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return new Date();
  const [y, m, d] = isoStr.split('-').map(Number);
  if (!y || !m || !d) return new Date(isoStr);
  return new Date(y, m - 1, d);
}

export function formatDateDisplay(isoStr, options = { weekday: 'short', month: 'short', day: 'numeric' }) {
  if (!isoStr) return '';
  const d = parseISODate(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString('en-US', options);
}

export function formatFullDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDay(isoStr) {
  return formatDateDisplay(isoStr, { weekday: 'short' });
}

export function getDateRange(days = 7) {
  const dates = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    dates.push(getOffsetDateISO(-i));
  }
  return dates;
}

export function isWithinLastDays(isoStr, days) {
  if (!isoStr) return false;
  const start = getOffsetDateISO(-(days - 1));
  const end = getTodayISO();
  return isoStr >= start && isoStr <= end;
}

export function formatTimerSeconds(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Calculates sleep duration between HH:MM strings, correctly handling overnight sleep.
 * Example: 23:15 to 07:00 -> 7.75 hours ("7h 45m").
 */
export function calculateSleepDuration(sleepTime, wakeTime) {
  if (!sleepTime || !wakeTime || !sleepTime.includes(':') || !wakeTime.includes(':')) {
    return { hours: 0, minutes: 0, formatted: '0h 0m' };
  }
  const [sh, sm] = sleepTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([sh, sm, wh, wm].some((n) => Number.isNaN(n))) {
    return { hours: 0, minutes: 0, formatted: '0h 0m' };
  }
  let startMins = sh * 60 + sm;
  let endMins = wh * 60 + wm;
  if (endMins <= startMins) {
    endMins += 24 * 60;
  }
  const totalMinutes = endMins - startMins;
  const hours = Number((totalMinutes / 60).toFixed(2));
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return {
    hours,
    minutes: totalMinutes,
    formatted: `${h}h ${m}m`,
  };
}

export function formatRelativeTime(isoTimestamp) {
  if (!isoTimestamp) return '';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

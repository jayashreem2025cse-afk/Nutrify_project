/**
 * Returns today's date in YYYY-MM-DD format for <input type="date" />
 */
export function getTodayInputDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Converts YYYY-MM-DD (or Date) into D/M/YYYY without leading zeros,
 * matching backend myTrackDate logic:
 * userDate.getDate() + "/" + (userDate.getMonth()+1) + "/" + userDate.getFullYear()
 */
export function toBackendDateString(inputDate) {
  if (!inputDate) {
    const now = new Date();
    return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
  }
  if (typeof inputDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(inputDate)) {
    const [year, month, day] = inputDate.split('-').map(Number);
    return `${day}/${month}/${year}`;
  }
  const parsed = new Date(inputDate);
  if (Number.isNaN(parsed.getTime())) return String(inputDate);
  return `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`;
}

/**
 * Formats YYYY-MM-DD or D/M/YYYY for readable display
 */
export function formatReadableDate(inputDate) {
  if (!inputDate) return '';
  let dateObj;
  if (/^\d{4}-\d{2}-\d{2}$/.test(inputDate)) {
    const [y, m, d] = inputDate.split('-').map(Number);
    dateObj = new Date(y, m - 1, d);
  } else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(inputDate)) {
    const [d, m, y] = inputDate.split('/').map(Number);
    dateObj = new Date(y, m - 1, d);
  } else {
    dateObj = new Date(inputDate);
  }
  if (Number.isNaN(dateObj.getTime())) return String(inputDate);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

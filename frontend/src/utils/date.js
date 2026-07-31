/** Local calendar date as YYYY-MM-DD (avoids UTC shift from toISOString). */
export function localDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Normalize HTML time input to HH:mm:ss for the Java backend. */
export function toBackendTime(time) {
  if (!time) return time;
  const parts = time.split(':');
  if (parts.length >= 3) {
    return `${parts[0]}:${parts[1]}:${parts[2]}`;
  }
  return `${parts[0]}:${parts[1]}:00`;
}

export function apiErrorMessage(err, fallback = 'Request failed.') {
  const data = err?.response?.data;
  if (!data) return fallback;
  if (data.message) return data.message;
  if (data.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).join(' ');
  }
  return fallback;
}

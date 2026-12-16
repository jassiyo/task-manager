// Due dates are stored as local 'YYYY-MM-DD' strings (what <input type="date"> produces),
// so they never shift when the user's time zone changes.

const pad = (n) => String(n).padStart(2, '0');

export const toIsoDate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const today = () => toIsoDate(new Date());

/** True for a well-formed date that exists on the calendar (rejects 2026-02-31). */
export function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const isOverdue = (task, now = today()) =>
  !task.completed && Boolean(task.dueDate) && task.dueDate < now;

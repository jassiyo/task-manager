import { isIsoDate } from './date';

export const PRIORITIES = ['low', 'medium', 'high'];
export const DEFAULT_PRIORITY = 'medium';
export const MAX_TITLE = 120;
export const MAX_CATEGORY = 30;

// crypto.randomUUID only exists in secure contexts (https / localhost),
// so opening the app over plain http on a LAN would otherwise crash on add.
export function createId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const normalizeTitle = (title) => title.trim().replace(/\s+/g, ' ');

// Categories are case-insensitive: "Work" and "work " are the same category.
export const normalizeCategory = (category) => category.trim().replace(/\s+/g, ' ').toLowerCase();

/** Cleans user input into the editable fields of a task. */
export const toTaskFields = ({ title, dueDate, priority, category }) => ({
  title: normalizeTitle(title),
  dueDate,
  priority,
  category: normalizeCategory(category),
});

/**
 * Coerces unknown data (e.g. from localStorage) into a valid task,
 * filling defaults for fields added in later versions. Returns null if unusable.
 */
export function normalizeTask(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = typeof raw.title === 'string' ? normalizeTitle(raw.title) : '';
  if (!title) return null;

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    title: title.slice(0, MAX_TITLE),
    completed: raw.completed === true,
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    dueDate: isIsoDate(raw.dueDate) ? raw.dueDate : '',
    priority: PRIORITIES.includes(raw.priority) ? raw.priority : DEFAULT_PRIORITY,
    category: typeof raw.category === 'string' ? normalizeCategory(raw.category).slice(0, MAX_CATEGORY) : '',
  };
}

export function normalizeTasks(data) {
  if (!Array.isArray(data)) return [];
  const seen = new Set();
  return data.map(normalizeTask).filter((task) => {
    if (!task || seen.has(task.id)) return false;
    seen.add(task.id);
    return true;
  });
}

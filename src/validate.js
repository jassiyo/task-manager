import { PRIORITIES } from './TaskContext';

export const MAX_TITLE = 120;
export const MAX_CATEGORY = 30;

export const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

const isRealDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00`).getTime());

/**
 * Returns { field: message } for every invalid field; empty object when valid.
 * `originalDueDate` lets an edit keep a date that has since passed.
 */
export function validateTask({ title = '', dueDate = '', priority = '', category = '' }, { originalDueDate } = {}) {
  const errors = {};

  const t = title.trim();
  if (!t) errors.title = 'Title is required.';
  else if (t.length < 3) errors.title = 'Title must be at least 3 characters.';
  else if (t.length > MAX_TITLE) errors.title = `Title must be under ${MAX_TITLE} characters.`;

  if (!dueDate) errors.dueDate = 'Due date is required.';
  else if (!isRealDate(dueDate)) errors.dueDate = 'Enter a valid date.';
  else if (dueDate < today() && dueDate !== originalDueDate) errors.dueDate = 'Due date cannot be in the past.';

  if (!PRIORITIES.includes(priority)) errors.priority = 'Choose a priority.';

  const c = category.trim();
  if (c.length > MAX_CATEGORY) errors.category = `Category must be under ${MAX_CATEGORY} characters.`;
  else if (c && !/^[\p{L}\p{N} _-]+$/u.test(c)) errors.category = 'Use letters, numbers, spaces, - or _ only.';

  return errors;
}

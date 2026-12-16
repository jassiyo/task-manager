import { PRIORITIES, MAX_TITLE, MAX_CATEGORY, normalizeTitle, normalizeCategory } from './task';
import { isIsoDate, today } from './date';

export const MIN_TITLE = 3;
export const MAX_DUE_DATE = '2100-12-31';

/**
 * Validates form values. Returns { field: message } for each invalid field.
 *
 * @param values   { title, dueDate, priority, category } as typed by the user
 * @param context  tasks: existing tasks (duplicate check)
 *                 editingId: id of the task being edited (excluded from duplicate check)
 *                 originalDueDate: an edit may keep a due date that has since passed
 */
export function validateTask(values, { tasks = [], editingId, originalDueDate } = {}) {
  const errors = {};

  const title = normalizeTitle(values.title ?? '');
  if (!title) errors.title = 'Title is required.';
  else if (title.length < MIN_TITLE) errors.title = `Title must be at least ${MIN_TITLE} characters.`;
  else if (title.length > MAX_TITLE) errors.title = `Title must be ${MAX_TITLE} characters or fewer.`;
  else if (
    tasks.some(
      (t) => t.id !== editingId && !t.completed && t.title.toLowerCase() === title.toLowerCase()
    )
  ) {
    errors.title = 'An active task with this title already exists.';
  }

  const { dueDate } = values;
  if (!dueDate) errors.dueDate = 'Due date is required.';
  else if (!isIsoDate(dueDate)) errors.dueDate = 'Enter a valid date.';
  else if (dueDate < today() && dueDate !== originalDueDate) errors.dueDate = 'Due date cannot be in the past.';
  else if (dueDate > MAX_DUE_DATE) errors.dueDate = 'Due date must be before 2101.';

  if (!PRIORITIES.includes(values.priority)) errors.priority = 'Choose a priority.';

  const category = normalizeCategory(values.category ?? '');
  if (category.length > MAX_CATEGORY) errors.category = `Category must be ${MAX_CATEGORY} characters or fewer.`;
  else if (category && !/^[\p{L}\p{N} _-]+$/u.test(category)) {
    errors.category = 'Use letters, numbers, spaces, - or _ only.';
  }

  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;

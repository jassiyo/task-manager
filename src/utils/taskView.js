import { PRIORITIES } from './task';

// Pure "selector" helpers: everything the list shows is derived from tasks + view settings.

export const FILTERS = {
  all: { label: 'All', test: () => true },
  active: { label: 'Active', test: (t) => !t.completed },
  completed: { label: 'Completed', test: (t) => t.completed },
};

const byNewest = (a, b) => b.createdAt - a.createdAt;

// Tasks without a due date sort after tasks that have one.
function byDueDate(a, b) {
  if (a.dueDate === b.dueDate) return 0;
  if (!a.dueDate) return 1;
  if (!b.dueDate) return -1;
  return a.dueDate < b.dueDate ? -1 : 1;
}

const byPriority = (a, b) => PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority);

// Every sort has tie-breakers so the order is stable and predictable.
export const SORTS = {
  created: { label: 'Newest', compare: byNewest },
  due: { label: 'Due date', compare: (a, b) => byDueDate(a, b) || byPriority(a, b) || byNewest(a, b) },
  priority: { label: 'Priority', compare: (a, b) => byPriority(a, b) || byDueDate(a, b) || byNewest(a, b) },
};

export function selectTasks(tasks, { filter = 'all', category = '', sort = 'created' } = {}) {
  const { test } = FILTERS[filter] ?? FILTERS.all;
  const { compare } = SORTS[sort] ?? SORTS.created;
  return tasks.filter((t) => test(t) && (!category || t.category === category)).sort(compare);
}

export const getCategories = (tasks) =>
  [...new Set(tasks.map((t) => t.category).filter(Boolean))].sort();

/** Slices one page out of items. Out-of-range pages are clamped, never empty. */
export function paginate(items, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    pageCount,
  };
}

/**
 * Page buttons to render: first, last, and neighbours of the current page,
 * with '…' for gaps. e.g. (5, 10) -> [1, '…', 4, 5, 6, '…', 10]
 */
export function getPageItems(page, pageCount) {
  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b);

  const items = [];
  pages.forEach((p, i) => {
    const gap = i > 0 ? p - pages[i - 1] : 1;
    if (gap === 2) items.push(p - 1); // a single hidden page is shown, not replaced by '…'
    else if (gap > 2) items.push('…');
    items.push(p);
  });
  return items;
}

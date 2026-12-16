import { getCategories, getPageItems, paginate, selectTasks } from './taskView';

const task = (id, fields) => ({ id, title: id, completed: false, createdAt: 0, dueDate: '', priority: 'medium', category: '', ...fields });

const tasks = [
  task('a', { createdAt: 1, dueDate: '2026-03-01', priority: 'low', category: 'home' }),
  task('b', { createdAt: 2, dueDate: '', priority: 'high', completed: true }),
  task('c', { createdAt: 3, dueDate: '2026-01-01', priority: 'medium', category: 'work' }),
  task('d', { createdAt: 4, dueDate: '2026-01-01', priority: 'high', category: 'work' }),
];
const ids = (list) => list.map((t) => t.id);

describe('selectTasks', () => {
  it('filters by status', () => {
    expect(ids(selectTasks(tasks, { filter: 'active' }))).toEqual(['d', 'c', 'a']);
    expect(ids(selectTasks(tasks, { filter: 'completed' }))).toEqual(['b']);
  });

  it('filters by category', () => {
    expect(ids(selectTasks(tasks, { category: 'work' }))).toEqual(['d', 'c']);
  });

  it('sorts by due date, with undated tasks last and priority as tie-breaker', () => {
    expect(ids(selectTasks(tasks, { sort: 'due' }))).toEqual(['d', 'c', 'a', 'b']);
  });

  it('sorts by priority, then due date', () => {
    expect(ids(selectTasks(tasks, { sort: 'priority' }))).toEqual(['d', 'b', 'c', 'a']);
  });

  it('falls back to defaults for unknown filter/sort values and does not mutate input', () => {
    const copy = [...tasks];
    expect(ids(selectTasks(tasks, { filter: '??', sort: '??' }))).toEqual(['d', 'c', 'b', 'a']);
    expect(tasks).toEqual(copy);
  });
});

describe('getCategories', () => {
  it('returns unique, sorted, non-empty categories', () => {
    expect(getCategories(tasks)).toEqual(['home', 'work']);
  });
});

describe('paginate', () => {
  const items = [1, 2, 3, 4, 5, 6, 7];

  it('slices the requested page', () => {
    expect(paginate(items, 2, 5)).toEqual({ items: [6, 7], page: 2, pageCount: 2 });
  });

  it('clamps out-of-range pages instead of returning an empty page', () => {
    expect(paginate(items, 9, 5).page).toBe(2);
    expect(paginate(items, 0, 5).page).toBe(1);
  });

  it('always has at least one page', () => {
    expect(paginate([], 3, 5)).toEqual({ items: [], page: 1, pageCount: 1 });
  });
});

describe('getPageItems', () => {
  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [1, 10, [1, 2, '…', 10]],
    [5, 10, [1, '…', 4, 5, 6, '…', 10]],
    [3, 10, [1, 2, 3, 4, '…', 10]], // a single hidden page is shown, not '…'
    [10, 10, [1, '…', 9, 10]],
  ])('page %i of %i -> %j', (page, count, expected) => {
    expect(getPageItems(page, count)).toEqual(expected);
  });
});

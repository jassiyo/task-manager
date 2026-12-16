import { validateTask } from './validate';

const valid = { title: 'Write report', dueDate: '2026-06-20', priority: 'medium', category: '' };

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 5, 15)); // 2026-06-15
});
afterAll(() => vi.useRealTimers());

describe('validateTask', () => {
  it('accepts valid input', () => {
    expect(validateTask(valid)).toEqual({});
  });

  it('accepts a due date of today', () => {
    expect(validateTask({ ...valid, dueDate: '2026-06-15' })).toEqual({});
  });

  describe('title', () => {
    it.each([
      ['', 'Title is required.'],
      ['    ', 'Title is required.'],
      ['ab', 'Title must be at least 3 characters.'],
      ['x'.repeat(121), 'Title must be 120 characters or fewer.'],
    ])('%j -> %s', (title, message) => {
      expect(validateTask({ ...valid, title }).title).toBe(message);
    });

    it('does not count surrounding whitespace toward the length', () => {
      expect(validateTask({ ...valid, title: '  a          ' }).title).toBe('Title must be at least 3 characters.');
    });

    it('rejects a duplicate of an active task, ignoring case and spacing', () => {
      const tasks = [{ id: '1', title: 'Write report', completed: false }];
      expect(validateTask({ ...valid, title: '  WRITE   report ' }, { tasks }).title).toMatch(/already exists/);
    });

    it('allows reusing the title of a completed task', () => {
      const tasks = [{ id: '1', title: 'Write report', completed: true }];
      expect(validateTask(valid, { tasks })).toEqual({});
    });

    it('does not treat the task being edited as its own duplicate', () => {
      const tasks = [{ id: '1', title: 'Write report', completed: false }];
      expect(validateTask(valid, { tasks, editingId: '1' })).toEqual({});
    });
  });

  describe('due date', () => {
    it.each([
      ['', 'Due date is required.'],
      ['2026-02-31', 'Enter a valid date.'],
      ['not-a-date', 'Enter a valid date.'],
      ['2026-06-14', 'Due date cannot be in the past.'],
      ['2101-01-01', 'Due date must be before 2101.'],
    ])('%j -> %s', (dueDate, message) => {
      expect(validateTask({ ...valid, dueDate }).dueDate).toBe(message);
    });

    it('lets an edit keep its original past due date, but not pick another past date', () => {
      const ctx = { originalDueDate: '2026-06-01' };
      expect(validateTask({ ...valid, dueDate: '2026-06-01' }, ctx)).toEqual({});
      expect(validateTask({ ...valid, dueDate: '2026-06-02' }, ctx).dueDate).toMatch(/past/);
    });
  });

  it('rejects an unknown priority', () => {
    expect(validateTask({ ...valid, priority: 'urgent' }).priority).toBe('Choose a priority.');
    expect(validateTask({ ...valid, priority: '' }).priority).toBe('Choose a priority.');
  });

  describe('category', () => {
    it('is optional', () => {
      expect(validateTask({ ...valid, category: '   ' })).toEqual({});
    });

    it('accepts unicode letters, numbers, spaces, - and _', () => {
      expect(validateTask({ ...valid, category: 'Café 2026_q-1' })).toEqual({});
    });

    it('rejects symbols and overly long names', () => {
      expect(validateTask({ ...valid, category: 'work!!' }).category).toMatch(/letters, numbers/);
      expect(validateTask({ ...valid, category: 'x'.repeat(31) }).category).toMatch(/30 characters/);
    });
  });

  it('reports every invalid field at once', () => {
    expect(Object.keys(validateTask({ title: '', dueDate: '', priority: '', category: '!' }))).toEqual([
      'title',
      'dueDate',
      'priority',
      'category',
    ]);
  });
});

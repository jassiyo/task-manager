import { normalizeTask, normalizeTasks, toTaskFields, createId } from './task';

describe('normalizeTasks', () => {
  it('returns [] for anything that is not an array', () => {
    for (const bad of [null, undefined, 'tasks', 42, { 0: {} }]) expect(normalizeTasks(bad)).toEqual([]);
  });

  it('drops unusable entries and duplicate ids', () => {
    const result = normalizeTasks([
      null,
      'text',
      { id: 'a', title: '   ' },
      { id: 'b', title: 42 },
      { id: 'c', title: 'Keep me' },
      { id: 'c', title: 'Duplicate id' },
    ]);
    expect(result.map((t) => t.title)).toEqual(['Keep me']);
  });
});

describe('normalizeTask', () => {
  it('fills defaults for tasks saved by older versions', () => {
    const task = normalizeTask({ id: 'x', title: 'Old task', completed: true });
    expect(task).toMatchObject({
      id: 'x',
      title: 'Old task',
      completed: true,
      dueDate: '',
      priority: 'medium',
      category: '',
    });
    expect(Number.isFinite(task.createdAt)).toBe(true);
  });

  it('repairs invalid field values', () => {
    const task = normalizeTask({
      title: '  Too   many   spaces ',
      completed: 'yes',
      createdAt: 'yesterday',
      dueDate: '2026-02-31',
      priority: 'urgent',
      category: '  Work  ',
    });
    expect(task).toMatchObject({
      title: 'Too many spaces',
      completed: false,
      dueDate: '',
      priority: 'medium',
      category: 'work',
    });
    expect(typeof task.id).toBe('string');
  });
});

describe('toTaskFields', () => {
  it('normalizes whitespace and category case', () => {
    expect(toTaskFields({ title: ' a  b ', dueDate: '2026-01-01', priority: 'low', category: ' Home  Stuff ' })).toEqual({
      title: 'a b',
      dueDate: '2026-01-01',
      priority: 'low',
      category: 'home stuff',
    });
  });
});

describe('createId', () => {
  it('works without crypto.randomUUID (non-secure contexts)', () => {
    const original = crypto.randomUUID;
    try {
      Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true });
      const a = createId();
      const b = createId();
      expect(a).toEqual(expect.any(String));
      expect(a).not.toBe(b);
    } finally {
      Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true });
    }
  });
});

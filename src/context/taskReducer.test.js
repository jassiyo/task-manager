import { taskReducer } from './taskReducer';

const a = { id: 'a', title: 'A', completed: false };
const b = { id: 'b', title: 'B', completed: true };
const state = Object.freeze([a, b]); // frozen: any mutation throws

describe('taskReducer', () => {
  it('adds new tasks to the front', () => {
    const c = { id: 'c', title: 'C', completed: false };
    expect(taskReducer(state, { type: 'added', task: c })).toEqual([c, a, b]);
  });

  it('updates only the matching task', () => {
    const next = taskReducer(state, { type: 'updated', id: 'a', changes: { title: 'A2' } });
    expect(next[0]).toEqual({ ...a, title: 'A2' });
    expect(next[1]).toBe(b);
  });

  it('toggles completion', () => {
    expect(taskReducer(state, { type: 'toggled', id: 'b' })[1].completed).toBe(false);
  });

  it('deletes a task and ignores unknown ids', () => {
    expect(taskReducer(state, { type: 'deleted', id: 'a' })).toEqual([b]);
    expect(taskReducer(state, { type: 'deleted', id: 'zzz' })).toEqual([a, b]);
  });

  it('clears completed tasks', () => {
    expect(taskReducer(state, { type: 'clearedCompleted' })).toEqual([a]);
  });

  it('restores removed tasks without duplicating existing ones', () => {
    expect(taskReducer([a], { type: 'restored', tasks: [a, b] })).toEqual([a, b]);
  });

  it('replaces all tasks (cross-tab sync)', () => {
    expect(taskReducer(state, { type: 'replaced', tasks: [b] })).toEqual([b]);
  });

  it('throws on unknown actions', () => {
    expect(() => taskReducer(state, { type: 'nope' })).toThrow('Unknown action: nope');
  });
});

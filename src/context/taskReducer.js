// Pure reducer: no ids, dates or storage here, so it is deterministic and easy to test.
// (React StrictMode calls reducers twice in development, which is only safe if they are pure.)

export function taskReducer(tasks, action) {
  switch (action.type) {
    case 'added':
      return [action.task, ...tasks];

    case 'updated':
      return tasks.map((t) => (t.id === action.id ? { ...t, ...action.changes } : t));

    case 'toggled':
      return tasks.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t));

    case 'deleted':
      return tasks.filter((t) => t.id !== action.id);

    case 'clearedCompleted':
      return tasks.filter((t) => !t.completed);

    case 'restored': {
      // Undo: put removed tasks back, skipping any that somehow still exist.
      const ids = new Set(tasks.map((t) => t.id));
      return [...tasks, ...action.tasks.filter((t) => !ids.has(t.id))];
    }

    case 'replaced':
      return action.tasks;

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

import { createContext, useContext, useEffect, useReducer } from 'react';
import { load, save } from './storage';

const STORAGE_KEY = 'tasks';
export const PRIORITIES = ['low', 'medium', 'high'];

const TaskContext = createContext(null);

function reducer(tasks, action) {
  switch (action.type) {
    case 'add':
      return [
        {
          id: crypto.randomUUID(),
          completed: false,
          createdAt: Date.now(),
          ...action.task,
        },
        ...tasks,
      ];
    case 'toggle':
      return tasks.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t));
    case 'update':
      return tasks.map((t) => (t.id === action.id ? { ...t, ...action.changes } : t));
    case 'delete':
      return tasks.filter((t) => t.id !== action.id);
    case 'clearCompleted':
      return tasks.filter((t) => !t.completed);
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function loadTasks() {
  const data = load(STORAGE_KEY, []);
  // Drop anything malformed rather than crash on bad stored data.
  return Array.isArray(data) ? data.filter((t) => t && typeof t.title === 'string' && t.id) : [];
}

export function TaskProvider({ children }) {
  const [tasks, dispatch] = useReducer(reducer, undefined, loadTasks);

  useEffect(() => save(STORAGE_KEY, tasks), [tasks]);

  return <TaskContext.Provider value={{ tasks, dispatch }}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used inside TaskProvider');
  return ctx;
}

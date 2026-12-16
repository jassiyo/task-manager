import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { taskReducer } from './taskReducer';
import { load, save } from '../utils/storage';
import { createId, normalizeTasks, toTaskFields } from '../utils/task';

export const STORAGE_KEY = 'tasks';

const TaskContext = createContext(null);

const loadTasks = () => normalizeTasks(load(STORAGE_KEY, []));

export function TaskProvider({ children }) {
  const [tasks, dispatch] = useReducer(taskReducer, undefined, loadTasks);
  const [saveFailed, setSaveFailed] = useState(false);
  // The last removal, kept so it can be undone: { tasks: Task[], message: string }
  const [lastRemoved, setLastRemoved] = useState(null);
  const syncedFromOtherTab = useRef(false);
  // Stable identity so the undo toast's timer isn't restarted by unrelated task changes.
  const dismissUndo = useCallback(() => setLastRemoved(null), []);

  // Persist every change. Changes that came from another tab are already in storage.
  useEffect(() => {
    if (syncedFromOtherTab.current) {
      syncedFromOtherTab.current = false;
      return;
    }
    setSaveFailed(!save(STORAGE_KEY, tasks));
  }, [tasks]);

  // Keep multiple open tabs in sync. `storage` only fires in the *other* tabs.
  useEffect(() => {
    function handleStorage(e) {
      if (e.key !== STORAGE_KEY && e.key !== null) return; // null = storage.clear()
      syncedFromOtherTab.current = true;
      dispatch({ type: 'replaced', tasks: loadTasks() });
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const value = useMemo(() => {
    const remember = (removed, message) => removed.length && setLastRemoved({ tasks: removed, message });

    return {
      tasks,
      saveFailed,
      lastRemoved,

      addTask(values) {
        const task = { id: createId(), createdAt: Date.now(), completed: false, ...toTaskFields(values) };
        dispatch({ type: 'added', task });
        return task;
      },
      updateTask: (id, values) => dispatch({ type: 'updated', id, changes: toTaskFields(values) }),
      toggleTask: (id) => dispatch({ type: 'toggled', id }),
      deleteTask(task) {
        dispatch({ type: 'deleted', id: task.id });
        remember([task], `Deleted "${task.title}"`);
      },
      clearCompleted() {
        const completed = tasks.filter((t) => t.completed);
        dispatch({ type: 'clearedCompleted' });
        remember(completed, `Cleared ${completed.length} completed ${completed.length === 1 ? 'task' : 'tasks'}`);
      },
      undoRemove() {
        if (!lastRemoved) return;
        dispatch({ type: 'restored', tasks: lastRemoved.tasks });
        setLastRemoved(null);
      },
      dismissUndo,
    };
  }, [tasks, saveFailed, lastRemoved, dismissUndo]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used inside <TaskProvider>');
  return ctx;
}

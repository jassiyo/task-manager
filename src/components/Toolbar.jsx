import { useTasks } from '../context/TaskContext';
import { FILTERS, SORTS } from '../utils/taskView';
import styles from './Toolbar.module.css';

export default function Toolbar({ view, onViewChange, categories }) {
  const { tasks, clearCompleted } = useTasks();
  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.length - activeCount;

  return (
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="Filter tasks">
        {Object.entries(FILTERS).map(([key, { label }]) => (
          <button
            key={key}
            className={view.filter === key ? styles.active : undefined}
            aria-pressed={view.filter === key}
            onClick={() => onViewChange({ filter: key })}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <select value={view.sort} onChange={(e) => onViewChange({ sort: e.target.value })} aria-label="Sort by">
          {Object.entries(SORTS).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        {categories.length > 0 && (
          <select
            value={view.category}
            onChange={(e) => onViewChange({ category: e.target.value })}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>#{c}</option>
            ))}
          </select>
        )}
      </div>

      <div className={styles.meta}>
        <span aria-live="polite">
          {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left
        </span>
        {completedCount > 0 && (
          <button className={styles.clear} onClick={clearCompleted}>
            Clear completed ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
}

import { useTasks } from '../TaskContext';
import styles from './Toolbar.module.css';

const FILTER_LABELS = { all: 'All', active: 'Active', completed: 'Completed' };

export default function Toolbar({
  filter, onFilter, sort, onSort, category, onCategory, categories, activeCount, hasCompleted,
}) {
  const { dispatch } = useTasks();

  return (
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="Filter tasks">
        {Object.entries(FILTER_LABELS).map(([key, label]) => (
          <button
            key={key}
            className={filter === key ? styles.active : undefined}
            aria-pressed={filter === key}
            onClick={() => onFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <select value={sort} onChange={(e) => onSort(e.target.value)} aria-label="Sort by">
          <option value="created">Newest</option>
          <option value="due">Due date</option>
          <option value="priority">Priority</option>
        </select>
        {categories.length > 0 && (
          <select value={category} onChange={(e) => onCategory(e.target.value)} aria-label="Category filter">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
      </div>

      <div className={styles.meta}>
        <span>{activeCount} {activeCount === 1 ? 'task' : 'tasks'} left</span>
        {hasCompleted && (
          <button className={styles.clear} onClick={() => dispatch({ type: 'clearCompleted' })}>
            Clear completed
          </button>
        )}
      </div>
    </div>
  );
}

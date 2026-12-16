import { useMemo, useRef, useState } from 'react';
import { useTasks } from './context/TaskContext';
import { useTheme } from './hooks/useTheme';
import { getCategories, paginate, selectTasks } from './utils/taskView';
import TaskForm from './components/TaskForm';
import Toolbar from './components/Toolbar';
import TaskList from './components/TaskList';
import Pagination from './components/Pagination';
import UndoToast from './components/UndoToast';
import styles from './App.module.css';

export const PAGE_SIZE = 5;

const DEFAULT_VIEW = { filter: 'all', sort: 'created', category: '' };

function getEmptyMessage(totalCount, { filter, category }) {
  if (totalCount === 0) return 'No tasks yet. Add one above to get started.';
  if (filter === 'active' && !category) return 'Nothing left to do. 🎉';
  const what = filter === 'all' ? 'tasks' : `${filter} tasks`;
  return category ? `No ${what} in #${category}.` : `No ${what} yet.`;
}

export default function App() {
  const { tasks, saveFailed } = useTasks();
  const [theme, toggleTheme] = useTheme();
  const [view, setView] = useState(DEFAULT_VIEW);
  const [page, setPage] = useState(1);
  // Mobile only: the add form collapses behind a toggle. CSS keeps it always open on wider screens.
  const [formOpen, setFormOpen] = useState(false);
  const formToggleRef = useRef(null);
  const formPanelRef = useRef(null);

  const categories = useMemo(() => getCategories(tasks), [tasks]);

  // If the selected category's last task is deleted, fall back to showing all categories.
  const category = categories.includes(view.category) ? view.category : '';
  const effectiveView = { ...view, category };

  const visible = useMemo(
    () => selectTasks(tasks, { filter: view.filter, sort: view.sort, category }),
    [tasks, view.filter, view.sort, category]
  );
  const current = paginate(visible, page, PAGE_SIZE);

  // Any change to what is shown starts from the first page.
  function changeView(changes) {
    setView((v) => ({ ...v, ...changes }));
    setPage(1);
  }

  // Make sure a newly added task is actually visible instead of hidden by the current filters.
  function handleAdded(task) {
    const changes = {};
    if (view.filter === 'completed') changes.filter = 'all';
    if (view.category && view.category !== task.category) changes.category = '';
    changeView(changes);
    setFormOpen(false); // on mobile, close the form to reveal the list
  }

  function toggleForm() {
    const opening = !formOpen;
    setFormOpen(opening);
    // Wait for the panel to become visible before focusing the title input.
    if (opening) requestAnimationFrame(() => formPanelRef.current?.querySelector('input')?.focus());
  }

  function handlePanelKeyDown(e) {
    if (e.key === 'Escape' && formOpen) {
      setFormOpen(false);
      formToggleRef.current?.focus();
    }
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <h1>Tasks</h1>
        <button
          ref={formToggleRef}
          className={styles.formToggle}
          aria-expanded={formOpen}
          aria-controls="add-task-panel"
          onClick={toggleForm}
        >
          {formOpen ? '✕ Close' : '+ New task'}
        </button>
        <button
          className={styles.theme}
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      {saveFailed && (
        <p className={styles.warning} role="alert">
          Your changes can't be saved in this browser (storage is full or disabled). They will be lost when you close
          this tab.
        </p>
      )}

      <div
        id="add-task-panel"
        ref={formPanelRef}
        className={`${styles.formPanel} ${formOpen ? styles.open : ''}`}
        onKeyDown={handlePanelKeyDown}
      >
        <div className={styles.formPanelInner}>
          <TaskForm onAdded={handleAdded} />
        </div>
      </div>

      <Toolbar view={effectiveView} onViewChange={changeView} categories={categories} />

      <TaskList tasks={current.items} emptyMessage={getEmptyMessage(tasks.length, effectiveView)} />

      <Pagination page={current.page} pageCount={current.pageCount} onPageChange={setPage} />

      <UndoToast />
    </main>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useTasks, PRIORITIES } from './TaskContext';
import { load, save } from './storage';
import TaskForm from './components/TaskForm';
import Toolbar from './components/Toolbar';
import TaskList from './components/TaskList';
import styles from './App.module.css';

const FILTERS = {
  all: () => true,
  active: (t) => !t.completed,
  completed: (t) => t.completed,
};

// Tasks without a due date sort last.
const SORTS = {
  created: (a, b) => b.createdAt - a.createdAt,
  due: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
  priority: (a, b) => PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority),
};

const prefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches;

export default function App() {
  const { tasks } = useTasks();
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('created');
  const [category, setCategory] = useState('');
  const [theme, setTheme] = useState(() => load('theme', prefersDark() ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('theme', theme);
  }, [theme]);

  const categories = useMemo(
    () => [...new Set(tasks.map((t) => t.category).filter(Boolean))].sort(),
    [tasks]
  );

  const visible = useMemo(
    () =>
      tasks
        .filter(FILTERS[filter])
        .filter((t) => !category || t.category === category)
        .sort(SORTS[sort]),
    [tasks, filter, sort, category]
  );

  const activeCount = tasks.filter((t) => !t.completed).length;

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <h1>Tasks</h1>
        <button
          className={styles.theme}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      <TaskForm categories={categories} />

      <Toolbar
        filter={filter}
        onFilter={setFilter}
        sort={sort}
        onSort={setSort}
        category={category}
        onCategory={setCategory}
        categories={categories}
        activeCount={activeCount}
        hasCompleted={tasks.length > activeCount}
      />

      <TaskList tasks={visible} totalCount={tasks.length} filter={filter} categories={categories} />
    </main>
  );
}

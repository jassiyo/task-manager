import { useState } from 'react';
import { useTasks, PRIORITIES } from '../TaskContext';
import { validateTitle, MAX_TITLE } from '../validate';
import styles from './TaskForm.module.css';

export default function TaskForm({ categories, onAdd }) {
  const { dispatch } = useTasks();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const err = validateTitle(title);
    if (err) return setError(err);
    dispatch({
      type: 'add',
      task: { title: title.trim(), dueDate, priority, category: category.trim() },
    });
    onAdd();
    setTitle('');
    setDueDate('');
    setError('');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.row}>
        <input
          className={styles.title}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          placeholder="What needs to be done?"
          maxLength={MAX_TITLE + 20}
          aria-label="New task"
          aria-invalid={!!error}
          aria-describedby={error ? 'task-error' : undefined}
          autoFocus
        />
        <button className={styles.add} type="submit">Add</button>
      </div>

      <div className={styles.row}>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          {PRIORITIES.map((p) => <option key={p} value={p}>{p} priority</option>)}
        </select>
        <input
          className={styles.category}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category (optional)"
          list="categories"
          maxLength={30}
          aria-label="Category"
        />
        <datalist id="categories">
          {categories.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>

      {error && <p id="task-error" className={styles.error} role="alert">{error}</p>}
    </form>
  );
}

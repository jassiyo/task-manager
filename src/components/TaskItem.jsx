import { useState } from 'react';
import { useTasks, PRIORITIES } from '../TaskContext';
import { validateTask, today, MAX_TITLE, MAX_CATEGORY } from '../validate';
import Field from './Field';
import styles from './TaskItem.module.css';

function formatDate(iso) {
  return new Date(`${iso}T00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TaskItem({ task, categories }) {
  const { dispatch } = useTasks();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);
  const [submitted, setSubmitted] = useState(false);
  const validate = () => validateTask(draft, { originalDueDate: task.dueDate });
  const errors = submitted ? validate() : {};

  const overdue = !task.completed && task.dueDate && task.dueDate < today();

  function startEdit() {
    setDraft({ priority: 'medium', dueDate: '', category: '', ...task });
    setSubmitted(false);
    setEditing(true);
  }

  function saveEdit(e) {
    e.preventDefault();
    if (Object.keys(validate()).length) return setSubmitted(true);
    dispatch({
      type: 'update',
      id: task.id,
      changes: {
        title: draft.title.trim(),
        dueDate: draft.dueDate,
        priority: draft.priority,
        category: draft.category.trim(),
      },
    });
    setEditing(false);
  }

  const set = (field) => (e) => setDraft({ ...draft, [field]: e.target.value });

  if (editing) {
    return (
      <li className={styles.item}>
        <form
          className={styles.editForm}
          onSubmit={saveEdit}
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
          noValidate
        >
          <Field label="Title" required error={errors.title}>
            <input value={draft.title} onChange={set('title')} maxLength={MAX_TITLE + 20} autoFocus />
          </Field>
          <div className={styles.editRow}>
            <Field label="Due date" required error={errors.dueDate}>
              <input type="date" value={draft.dueDate} onChange={set('dueDate')} />
            </Field>
            <Field label="Priority" required error={errors.priority}>
              <select value={draft.priority} onChange={set('priority')}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Category" error={errors.category} className={styles.grow}>
              <input
                value={draft.category}
                onChange={set('category')}
                placeholder="Optional"
                list="categories"
                maxLength={MAX_CATEGORY + 10}
              />
            </Field>
          </div>
          <div className={styles.editRow}>
            <button type="submit" className={styles.save}>Save</button>
            <button type="button" className={styles.ghost} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`${styles.item} ${task.completed ? styles.done : ''}`}>
      <input
        type="checkbox"
        className={styles.check}
        checked={task.completed}
        onChange={() => dispatch({ type: 'toggle', id: task.id })}
        aria-label={`Mark "${task.title}" ${task.completed ? 'active' : 'complete'}`}
      />

      <div className={styles.body} onDoubleClick={startEdit}>
        <span className={styles.title}>{task.title}</span>
        <div className={styles.meta}>
          {task.priority && (
            <span className={`${styles.badge} ${styles[task.priority]}`}>{task.priority}</span>
          )}
          {task.category && <span className={styles.tag}>#{task.category}</span>}
          {task.dueDate && (
            <span className={overdue ? styles.overdue : undefined}>
              {overdue ? 'Overdue · ' : 'Due '}{formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.ghost} onClick={startEdit} aria-label={`Edit "${task.title}"`}>Edit</button>
        <button
          className={`${styles.ghost} ${styles.delete}`}
          onClick={() => dispatch({ type: 'delete', id: task.id })}
          aria-label={`Delete "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

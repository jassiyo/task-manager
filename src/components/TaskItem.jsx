import { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { useTaskForm } from '../hooks/useTaskForm';
import { formatDate, isOverdue, today } from '../utils/date';
import TaskFields from './TaskFields';
import styles from './TaskItem.module.css';

function EditTaskForm({ task, onDone }) {
  const { tasks, updateTask } = useTasks();
  const form = useTaskForm(
    { title: task.title, dueDate: task.dueDate, priority: task.priority, category: task.category },
    { tasks, editingId: task.id, originalDueDate: task.dueDate }
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.validate(e.currentTarget)) return;
    updateTask(task.id, form.values);
    onDone();
  }

  // An existing task may keep a due date that has since passed.
  const minDate = task.dueDate && task.dueDate < today() ? task.dueDate : today();

  return (
    <form
      className={styles.editForm}
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === 'Escape' && onDone()}
      noValidate
      aria-label={`Edit "${task.title}"`}
    >
      <TaskFields form={form} minDate={minDate} autoFocus />
      <div className={styles.editActions}>
        <button type="submit" className={styles.save}>Save</button>
        <button type="button" className={styles.ghost} onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

export default function TaskItem({ task }) {
  const { toggleTask, deleteTask } = useTasks();
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className={styles.item}>
        <EditTaskForm task={task} onDone={() => setEditing(false)} />
      </li>
    );
  }

  const overdue = isOverdue(task);

  return (
    <li className={`${styles.item} ${task.completed ? styles.done : ''}`}>
      <input
        type="checkbox"
        className={styles.check}
        checked={task.completed}
        onChange={() => toggleTask(task.id)}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'active' : 'complete'}`}
      />

      <div className={styles.body} onDoubleClick={() => setEditing(true)}>
        <span className={styles.title}>{task.title}</span>
        <div className={styles.meta}>
          <span className={`${styles.badge} ${styles[task.priority]}`}>{task.priority}</span>
          {task.category && <span className={styles.tag}>#{task.category}</span>}
          {task.dueDate && (
            <span className={overdue ? styles.overdue : undefined}>
              {overdue ? 'Overdue · ' : 'Due '}
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.ghost} onClick={() => setEditing(true)} aria-label={`Edit "${task.title}"`}>
          Edit
        </button>
        <button
          className={`${styles.ghost} ${styles.delete}`}
          onClick={() => deleteTask(task)}
          aria-label={`Delete "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

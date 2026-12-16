import { useTasks } from '../context/TaskContext';
import { useTaskForm } from '../hooks/useTaskForm';
import { today } from '../utils/date';
import { DEFAULT_PRIORITY } from '../utils/task';
import TaskFields from './TaskFields';
import styles from './TaskForm.module.css';

const EMPTY = { title: '', dueDate: '', priority: DEFAULT_PRIORITY, category: '' };

export default function TaskForm({ onAdded }) {
  const { tasks, addTask } = useTasks();
  const form = useTaskForm(EMPTY, { tasks });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.validate(e.currentTarget)) return;
    const task = addTask(form.values);
    // Keep priority and category: users often add several similar tasks in a row.
    form.reset({ ...EMPTY, priority: task.priority, category: task.category });
    onAdded?.(task);
    e.currentTarget.querySelector('input')?.focus();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate aria-label="Add task">
      <TaskFields
        form={form}
        minDate={today()}
        autoFocus
        titleAction={<button className={styles.add} type="submit">Add</button>}
      />
      <p className={styles.hint}>
        <span aria-hidden="true">*</span> Required field
      </p>
    </form>
  );
}

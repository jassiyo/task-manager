import { useTasks } from '../context/TaskContext';
import { MAX_CATEGORY, MAX_TITLE, PRIORITIES } from '../utils/task';
import { getCategories } from '../utils/taskView';
import { MAX_DUE_DATE } from '../utils/validate';
import Field from './Field';
import styles from './TaskFields.module.css';

// The inputs shared by the add and edit forms, so both always validate and look the same.
export default function TaskFields({ form, minDate, autoFocus, titleAction }) {
  const { tasks } = useTasks();
  const { bind, errors } = form;

  return (
    <>
      <div className={styles.row}>
        <Field label="Title" required error={errors.title} className={styles.grow}>
          <input
            {...bind('title')}
            placeholder="What needs to be done?"
            // A little over the limit so pasting long text shows the error instead of silently cutting it.
            maxLength={MAX_TITLE + 20}
            autoFocus={autoFocus}
          />
        </Field>
        {titleAction}
      </div>

      <div className={styles.row}>
        <Field label="Due date" required error={errors.dueDate}>
          <input type="date" {...bind('dueDate')} min={minDate} max={MAX_DUE_DATE} />
        </Field>
        <Field label="Priority" required error={errors.priority}>
          <select {...bind('priority')}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </Field>
        <Field label="Category" error={errors.category} className={styles.grow}>
          <input {...bind('category')} placeholder="Optional" list="task-categories" maxLength={MAX_CATEGORY + 10} />
        </Field>
        <datalist id="task-categories">
          {getCategories(tasks).map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>
    </>
  );
}

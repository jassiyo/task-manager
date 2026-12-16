import { useState } from 'react';
import { useTasks, PRIORITIES } from '../TaskContext';
import { validateTask, today, MAX_TITLE, MAX_CATEGORY } from '../validate';
import Field from './Field';
import styles from './TaskForm.module.css';

const EMPTY = { title: '', dueDate: '', priority: 'medium', category: '' };

export default function TaskForm({ categories, onAdd }) {
  const { dispatch } = useTasks();
  const [values, setValues] = useState(EMPTY);
  // Errors show after the first submit attempt, then update live as the user fixes them.
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validateTask(values) : {};

  const set = (field) => (e) => setValues({ ...values, [field]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    if (Object.keys(validateTask(values)).length) {
      setSubmitted(true);
      // Focus the first invalid field so keyboard and screen-reader users land on it.
      requestAnimationFrame(() => e.target.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    dispatch({
      type: 'add',
      task: { ...values, title: values.title.trim(), category: values.category.trim() },
    });
    onAdd();
    setValues({ ...EMPTY, priority: values.priority, category: values.category.trim() });
    setSubmitted(false);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.row}>
        <Field label="Title" required error={errors.title} className={styles.title}>
          <input
            value={values.title}
            onChange={set('title')}
            placeholder="What needs to be done?"
            maxLength={MAX_TITLE + 20}
            autoFocus
          />
        </Field>
        <button className={styles.add} type="submit">Add</button>
      </div>

      <div className={styles.row}>
        <Field label="Due date" required error={errors.dueDate}>
          <input type="date" value={values.dueDate} onChange={set('dueDate')} min={today()} />
        </Field>
        <Field label="Priority" required error={errors.priority}>
          <select value={values.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Category" error={errors.category} className={styles.category}>
          <input
            value={values.category}
            onChange={set('category')}
            placeholder="Optional"
            list="categories"
            maxLength={MAX_CATEGORY + 10}
          />
        </Field>
        <datalist id="categories">
          {categories.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>

      <p className={styles.hint}><span aria-hidden="true">*</span> Required field</p>
    </form>
  );
}

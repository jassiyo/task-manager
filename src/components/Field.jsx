import { cloneElement, useId } from 'react';
import styles from './Field.module.css';

// Label + control + error message, with the accessibility wiring done once.
export default function Field({ label, required, error, className, children }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`${styles.field} ${className || ''}`}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required} aria-hidden="true"> *</span>}
      </label>
      {cloneElement(children, {
        id,
        required,
        'aria-invalid': !!error,
        'aria-describedby': error ? errorId : undefined,
        className: `${children.props.className || ''} ${error ? styles.invalid : ''}`,
      })}
      {error && <span id={errorId} className={styles.error} role="alert">{error}</span>}
    </div>
  );
}

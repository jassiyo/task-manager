import { useState } from 'react';
import { hasErrors, validateTask } from '../utils/validate';

/**
 * Form state + validation shared by the add and edit forms.
 * Errors appear after the first submit attempt, then update live as the user types.
 */
export function useTaskForm(initialValues, validationContext) {
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted ? validateTask(values, validationContext) : {};

  const bind = (field) => ({
    value: values[field],
    onChange: (e) => setValues((v) => ({ ...v, [field]: e.target.value })),
  });

  /** Returns true when valid; otherwise reveals errors and focuses the first invalid field. */
  function validate(form) {
    if (!hasErrors(validateTask(values, validationContext))) return true;
    setSubmitted(true);
    requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus());
    return false;
  }

  function reset(nextValues = initialValues) {
    setValues(nextValues);
    setSubmitted(false);
  }

  return { values, errors, bind, validate, reset };
}

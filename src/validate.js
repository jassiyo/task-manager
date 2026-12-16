export const MAX_TITLE = 120;

// Returns an error message, or '' when the title is valid.
export function validateTitle(title) {
  const t = title.trim();
  if (!t) return 'Task cannot be empty.';
  if (t.length > MAX_TITLE) return `Keep it under ${MAX_TITLE} characters.`;
  return '';
}

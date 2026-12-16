import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskProvider } from './context/TaskContext';
import App from './App';

const FUTURE = '2099-01-15';

function renderApp() {
  const user = userEvent.setup();
  render(
    <TaskProvider>
      <App />
    </TaskProvider>
  );
  return { user };
}

const addForm = () => screen.getByRole('form', { name: 'Add task' });
const taskList = () => screen.queryByRole('list', { name: 'Tasks' });
const visibleTitles = () =>
  taskList() ? within(taskList()).getAllByRole('listitem').map((li) => li.querySelector('span').textContent) : [];
const stored = () => JSON.parse(localStorage.getItem('tasks'));

function seed(tasks) {
  localStorage.setItem(
    'tasks',
    JSON.stringify(
      tasks.map((t, i) => ({
        id: `t${i}`,
        completed: false,
        createdAt: 1000 - i, // first seeded task is the newest
        dueDate: FUTURE,
        priority: 'medium',
        category: '',
        ...t,
      }))
    )
  );
}

async function addTask(user, { title, dueDate = FUTURE, priority, category } = {}) {
  const form = within(addForm());
  if (title) await user.type(form.getByLabelText(/^Title/), title);
  if (dueDate) fireEvent.change(form.getByLabelText(/^Due date/), { target: { value: dueDate } });
  if (priority) await user.selectOptions(form.getByLabelText(/^Priority/), priority);
  if (category) await user.type(form.getByLabelText(/^Category/), category);
  await user.click(form.getByRole('button', { name: 'Add' }));
}

describe('adding tasks', () => {
  it('shows an empty state when there are no tasks', () => {
    renderApp();
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('adds a task, resets the form and saves it', async () => {
    const { user } = renderApp();
    await addTask(user, { title: '  Buy   milk ', priority: 'high', category: 'Home' });

    expect(visibleTitles()).toEqual(['Buy milk']);
    expect(within(addForm()).getByLabelText(/^Title/)).toHaveValue('');
    expect(stored()).toEqual([
      expect.objectContaining({ title: 'Buy milk', priority: 'high', category: 'home', dueDate: FUTURE, completed: false }),
    ]);
  });

  it('shows all required-field errors and focuses the first invalid field', async () => {
    const { user } = renderApp();
    await addTask(user, { dueDate: '' });

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.getByText('Due date is required.')).toBeInTheDocument();
    expect(within(addForm()).getByLabelText(/^Title/)).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(within(addForm()).getByLabelText(/^Title/)).toHaveFocus());
    expect(taskList()).not.toBeInTheDocument();
  });

  it('clears an error as soon as the field is fixed', async () => {
    const { user } = renderApp();
    await addTask(user, {});
    await user.type(within(addForm()).getByLabelText(/^Title/), 'Fixed');
    expect(screen.queryByText('Title is required.')).not.toBeInTheDocument();
  });

  it('rejects past due dates and duplicate active titles', async () => {
    const { user } = renderApp();
    await addTask(user, { title: 'Old', dueDate: '2000-01-01' });
    expect(screen.getByText('Due date cannot be in the past.')).toBeInTheDocument();

    fireEvent.change(within(addForm()).getByLabelText(/^Due date/), { target: { value: FUTURE } });
    await user.click(within(addForm()).getByRole('button', { name: 'Add' }));
    await addTask(user, { title: 'OLD' });
    expect(screen.getByText(/already exists/)).toBeInTheDocument();
    expect(visibleTitles()).toEqual(['Old']);
  });

  it('switches away from the "Completed" filter so a new task is visible', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Completed' }));
    await addTask(user, { title: 'New one' });
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(visibleTitles()).toEqual(['New one']);
  });
});

describe('mobile add-task dropdown', () => {
  // jsdom has no media queries, so this checks the state the CSS relies on.
  it('opens with the toggle, focuses the title, and closes after adding or on Escape', async () => {
    const { user } = renderApp();
    const toggle = screen.getByRole('button', { name: '+ New task' });
    const panel = document.getElementById('add-task-panel');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'add-task-panel');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(panel).toHaveClass('open');
    await waitFor(() => expect(within(addForm()).getByLabelText(/^Title/)).toHaveFocus());

    await addTask(user, { title: 'From mobile' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(panel).not.toHaveClass('open');
    expect(visibleTitles()).toEqual(['From mobile']);

    await user.click(toggle);
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });
});

describe('managing tasks', () => {
  it('toggles completion and filters by status', async () => {
    seed([{ title: 'First' }, { title: 'Second' }]);
    const { user } = renderApp();

    await user.click(screen.getByRole('checkbox', { name: /mark "first" as complete/i }));
    expect(screen.getByText('1 task left')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Active' }));
    expect(visibleTitles()).toEqual(['Second']);
    await user.click(screen.getByRole('button', { name: 'Completed' }));
    expect(visibleTitles()).toEqual(['First']);
  });

  it('edits a task, validates the edit, and cancels with Escape', async () => {
    seed([{ title: 'Draft' }]);
    const { user } = renderApp();

    await user.click(screen.getByRole('button', { name: 'Edit "Draft"' }));
    const editForm = within(screen.getByRole('form', { name: 'Edit "Draft"' }));
    const title = editForm.getByLabelText(/^Title/);

    await user.clear(title);
    await user.click(editForm.getByRole('button', { name: 'Save' }));
    expect(editForm.getByText('Title is required.')).toBeInTheDocument();

    await user.type(title, 'Final');
    await user.click(editForm.getByRole('button', { name: 'Save' }));
    expect(visibleTitles()).toEqual(['Final']);

    await user.click(screen.getByRole('button', { name: 'Edit "Final"' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('form', { name: /^Edit/ })).not.toBeInTheDocument();
    expect(visibleTitles()).toEqual(['Final']);
  });

  it('lets an overdue task be edited without changing its past due date', async () => {
    seed([{ title: 'Late', dueDate: '2001-01-01' }]);
    const { user } = renderApp();
    expect(screen.getByText(/overdue/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit "Late"' }));
    await user.type(screen.getByDisplayValue('Late'), ' report');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(visibleTitles()).toEqual(['Late report']);
  });

  it('deletes a task and can undo it', async () => {
    seed([{ title: 'Keep' }, { title: 'Oops' }]);
    const { user } = renderApp();

    await user.click(screen.getByRole('button', { name: 'Delete "Oops"' }));
    expect(visibleTitles()).toEqual(['Keep']);
    expect(screen.getByRole('status')).toHaveTextContent('Deleted "Oops"');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(visibleTitles()).toEqual(['Keep', 'Oops']);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('clears completed tasks and can undo it', async () => {
    seed([{ title: 'Done 1', completed: true }, { title: 'Open' }, { title: 'Done 2', completed: true }]);
    const { user } = renderApp();

    await user.click(screen.getByRole('button', { name: 'Clear completed (2)' }));
    expect(visibleTitles()).toEqual(['Open']);
    expect(screen.getByRole('status')).toHaveTextContent('Cleared 2 completed tasks');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(visibleTitles()).toEqual(['Done 1', 'Open', 'Done 2']);
  });

  it('auto-dismisses the undo message', async () => {
    vi.useFakeTimers();
    try {
      seed([{ title: 'Gone' }]);
      renderApp();
      fireEvent.click(screen.getByRole('button', { name: 'Delete "Gone"' }));
      expect(screen.getByRole('status')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(6000));
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('resets the category filter when its last task is deleted', async () => {
    seed([{ title: 'Work task', category: 'work' }, { title: 'Home task', category: 'home' }]);
    const { user } = renderApp();

    await user.selectOptions(screen.getByLabelText('Filter by category'), 'work');
    expect(visibleTitles()).toEqual(['Work task']);

    await user.click(screen.getByRole('button', { name: 'Delete "Work task"' }));
    expect(visibleTitles()).toEqual(['Home task']);
  });
});

describe('pagination', () => {
  const seven = Array.from({ length: 7 }, (_, i) => ({ title: `Task ${i + 1}` }));

  it('shows 5 tasks per page', async () => {
    seed(seven);
    const { user } = renderApp();
    expect(visibleTitles()).toHaveLength(5);

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(visibleTitles()).toEqual(['Task 6', 'Task 7']);
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  it('moves back a page when the last task on the current page is deleted', async () => {
    seed(seven.slice(0, 6));
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    await user.click(screen.getByRole('button', { name: 'Delete "Task 6"' }));

    expect(visibleTitles()).toHaveLength(5);
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('returns to page 1 when the filter changes', async () => {
    seed(seven);
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    await user.click(screen.getByRole('button', { name: 'Active' }));
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('persistence', () => {
  it('restores saved tasks after a reload', async () => {
    const { user } = renderApp();
    await addTask(user, { title: 'Survives reload' });

    document.body.innerHTML = '';
    renderApp();
    expect(visibleTitles()).toEqual(['Survives reload']);
  });

  it('starts empty instead of crashing on corrupted storage', () => {
    localStorage.setItem('tasks', '{not json');
    renderApp();
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('loads tasks saved by an older version without the newer fields', () => {
    localStorage.setItem('tasks', JSON.stringify([{ id: '1', title: 'Legacy', completed: false }]));
    renderApp();
    expect(visibleTitles()).toEqual(['Legacy']);
    expect(within(taskList()).getByText('medium')).toBeInTheDocument();
  });

  it('warns the user when changes cannot be saved', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    try {
      const { user } = renderApp();
      await addTask(user, { title: 'Unsaved' });
      expect(screen.getByRole('alert')).toHaveTextContent(/can't be saved/);
      expect(visibleTitles()).toEqual(['Unsaved']); // the app keeps working in memory
    } finally {
      setItem.mockRestore();
    }
  });

  it('syncs changes made in another tab', () => {
    renderApp();
    seed([{ title: 'From other tab' }]);
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'tasks' })));
    expect(visibleTitles()).toEqual(['From other tab']);
  });
});

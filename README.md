# Task Manager

A task management app built with **React 19**, **Context API + `useReducer`**, and **CSS Modules**, bundled with Vite.

## Features

**Core**
- Add, view, complete, and delete tasks
- Filter by **All / Active / Completed**
- Tasks persist in `localStorage`

**Bonus**
- Edit tasks inline (Edit button or double-click; `Esc` cancels)
- Due dates, with overdue tasks highlighted
- Priority (low / medium / high) and sorting by newest, due date, or priority
- Categories, with a category filter and autocomplete from existing categories
- Dark mode (follows the OS setting by default and is remembered)
- Mobile: the add form collapses into a "+ New task" dropdown (closes after adding, `Esc` closes it)

**Extras**
- Pagination (5 per page) that collapses to `1 … 4 5 6 … 10` when there are many pages
- **Undo** for delete and "Clear completed"
- Sync between browser tabs

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # run the test suite once
npm run test:watch
npm run lint
npm run build
```

Requires Node 20+.

## Project structure

```
src/
  main.jsx                 entry: StrictMode > ErrorBoundary > TaskProvider > App
  App.jsx                  page layout and view state (filter, sort, category, page)
  context/
    taskReducer.js         pure reducer: every state transition
    TaskContext.jsx        provider: persistence, cross-tab sync, undo, action API
  hooks/
    useTaskForm.js         form state + validation shared by the add and edit forms
    useTheme.js            dark/light theme
  utils/                   plain functions, no React (unit tested)
    validate.js            form validation rules
    task.js                task model: defaults, normalizing, migrating stored data
    taskView.js            filtering, sorting, pagination
    date.js                time-zone-safe date helpers
    storage.js             localStorage wrappers that never throw
  components/              presentational components, each with its own CSS module
```

## Design decisions

- **Context + `useReducer` instead of prop drilling.** Components get named actions (`addTask`, `deleteTask`, …) from `useTasks()` rather than a raw `dispatch`. That keeps the action shapes in one place. The reducer is pure (ids and timestamps are created in the provider), which StrictMode needs and which makes it easy to test.
- **Derived state is computed, not stored.** The visible list, categories, page count and counters are all calculated from `tasks` and the view settings with pure functions in `utils/taskView.js`, so nothing can get out of sync.
- **Business logic lives in `utils/`, outside the components.** Validation, normalization, sorting and pagination are plain functions with unit tests. The components mostly just render.
- **A single set of form inputs.** The add and edit forms share `TaskFields` and `useTaskForm`, so they always validate and look the same.
- **Dates are local `YYYY-MM-DD` strings**, the same format `<input type="date">` uses. A task due on the 15th never moves to the 14th because of a time-zone conversion.

## Validation

| Field    | Rules |
|----------|-------|
| Title \*    | Required, 3–120 characters, surrounding and repeated spaces removed, no duplicate of another **active** task (case-insensitive) |
| Due date \* | Required, a real calendar date (`2026-02-31` is rejected), not in the past, before 2101. An edited task may keep a due date that has already passed. |
| Priority \* | Must be one of low / medium / high |
| Category | Optional, up to 30 characters, letters / numbers / spaces / `-` / `_`, case-insensitive (`Work` and `work` are the same category) |

Errors appear under each field after the first submit attempt and update as the user types. Focus moves to the first invalid field. Each input has `aria-invalid` and `aria-describedby` linking it to its error message.

## Edge cases handled

**Stored data**
- Corrupted JSON, values that aren't an array, or broken entries in `localStorage` → those entries are skipped and the app starts normally
- Tasks saved by an older version that are missing newer fields → default values are filled in (`normalizeTask`)
- Duplicate ids in storage → removed
- Storage full or disabled (Safari private mode, quota) → a warning banner appears and the app keeps working in memory
- Changes made in another open tab → picked up through the `storage` event, without saving them back and forth between tabs

**UI state**
- Deleting the last task on a page → moves to the previous page instead of showing an empty one
- Deleting the last task in the selected category → the category filter goes back to "All categories"
- Adding a task while viewing "Completed" or another category → the filters switch so the new task is visible
- Changing the filter, sort or category → goes back to page 1
- Empty-state messages specific to each filter and category combination
- The undo message pauses while it's hovered or focused, so it can't disappear mid-click

**Other**
- `crypto.randomUUID` is unavailable over plain http (for example when testing on a phone over the LAN) → a fallback id generator is used
- Saved theme is applied before the first paint → no light-mode flash in dark mode
- An unexpected render error → an error boundary shows a recovery screen with options to reload or delete saved data
- Long titles without spaces wrap; the layout fits the viewport, and only the task list scrolls
- `prefers-reduced-motion` turns off the toast animation

## Testing

86 tests with **Vitest** and **React Testing Library**:

- **Unit tests** for the reducer, validation, normalization/migration, sorting/filtering/pagination, and date helpers
- **Integration tests** that render the whole app and use it like a user: adding with validation errors, editing, Escape to cancel, delete/undo, clear completed/undo, filters, pagination behaviour, reloading, corrupted storage, storage-full warning, and cross-tab sync

GitHub Actions runs lint, tests and the build on every push and pull request.

## Possible next steps

- TypeScript for the task model and action types
- Drag-and-drop manual ordering
- Using the URL to store the selected filter, sort and page, so views can be shared and survive a reload

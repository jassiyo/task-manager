# Task Manager

A small React task manager built with Vite, Context API + `useReducer`, and CSS Modules.

## Features
- Add, complete, edit (button or double-click), and delete tasks
- Filter: All / Active / Completed, plus filter by category
- Due dates (overdue highlighted), priority, categories
- Sort by newest, due date, or priority
- Pagination (5 tasks per page)
- Dark mode (follows system preference, remembered)
- Tasks persist in `localStorage`; corrupt or unavailable storage is handled gracefully
- Validation with required fields (title, due date, priority), per-field inline errors, no past due dates, empty states for every filter

## Structure
```
src/
  TaskContext.jsx   state (reducer) + provider + persistence
  storage.js        safe localStorage helpers
  validate.js       title validation
  App.jsx           filtering, sorting, theme
  components/       TaskForm, Toolbar, TaskList, TaskItem (+ CSS modules)
```

## Run
```bash
npm install
npm run dev
```

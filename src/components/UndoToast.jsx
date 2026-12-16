import { useEffect, useState } from 'react';
import { useTasks } from '../context/TaskContext';
import styles from './UndoToast.module.css';

const TIMEOUT_MS = 6000;

export default function UndoToast() {
  const { lastRemoved, undoRemove, dismissUndo } = useTasks();
  // Pause the countdown while the user hovers or focuses the toast, so it can't vanish mid-click.
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!lastRemoved || paused) return;
    const timer = setTimeout(dismissUndo, TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [lastRemoved, paused, dismissUndo]);

  if (!lastRemoved) return null;

  return (
    <div
      className={styles.toast}
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className={styles.message}>{lastRemoved.message}</span>
      <button className={styles.undo} onClick={undoRemove}>Undo</button>
      <button className={styles.close} onClick={dismissUndo} aria-label="Dismiss">×</button>
    </div>
  );
}

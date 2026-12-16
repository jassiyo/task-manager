import TaskItem from './TaskItem';
import styles from './TaskList.module.css';

export default function TaskList({ tasks, emptyMessage }) {
  if (tasks.length === 0) return <p className={styles.empty}>{emptyMessage}</p>;

  return (
    <ul className={styles.list} aria-label="Tasks">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}

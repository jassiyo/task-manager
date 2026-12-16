import TaskItem from './TaskItem';
import styles from './TaskList.module.css';

const EMPTY = {
  all: 'No tasks yet. Add one above to get started.',
  active: 'Nothing left to do. 🎉',
  completed: 'No completed tasks yet.',
};

export default function TaskList({ tasks, totalCount, filter, categories }) {
  if (tasks.length === 0) {
    return <p className={styles.empty}>{totalCount === 0 ? EMPTY.all : EMPTY[filter]}</p>;
  }

  return (
    <ul className={styles.list}>
      {tasks.map((task) => <TaskItem key={task.id} task={task} categories={categories} />)}
    </ul>
  );
}

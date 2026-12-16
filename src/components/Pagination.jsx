import styles from './Pagination.module.css';

export default function Pagination({ page, pageCount, onPage }) {
  if (pageCount <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="Task pages">
      <button onClick={() => onPage(page - 1)} disabled={page === 1}>← Prev</button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          className={n === page ? styles.current : undefined}
          aria-current={n === page ? 'page' : undefined}
          onClick={() => onPage(n)}
        >
          {n}
        </button>
      ))}
      <button onClick={() => onPage(page + 1)} disabled={page === pageCount}>Next →</button>
    </nav>
  );
}

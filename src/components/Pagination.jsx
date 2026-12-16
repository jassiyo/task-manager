import { getPageItems } from '../utils/taskView';
import styles from './Pagination.module.css';

export default function Pagination({ page, pageCount, onPageChange }) {
  if (pageCount <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1} aria-label="Previous page">
        ← Prev
      </button>
      {getPageItems(page, pageCount).map((item, i) =>
        item === '…' ? (
          <span key={`gap-${i}`} className={styles.gap} aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            className={item === page ? styles.current : undefined}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            onClick={() => onPageChange(item)}
          >
            {item}
          </button>
        )
      )}
      <button onClick={() => onPageChange(page + 1)} disabled={page === pageCount} aria-label="Next page">
        Next →
      </button>
    </nav>
  );
}

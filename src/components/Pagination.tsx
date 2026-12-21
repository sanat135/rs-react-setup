import { useSearchParams } from 'react-router';

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  function changePage(nextPage: number) {
    const params = new URLSearchParams(searchParams);

    params.set('page', String(nextPage));

    setSearchParams(params);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>
        ← Previous
      </button>

      <span className="page-number">
        Page {page} of {totalPages}
      </span>

      <button type="button" disabled={page >= totalPages} onClick={() => changePage(page + 1)}>
        Next →
      </button>
    </nav>
  );
}

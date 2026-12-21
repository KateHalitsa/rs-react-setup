interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (value: number) => void;
}
export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  return (
    <>
      {totalPages > 0 && (
        <>
          <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
            Next
          </button>
        </>
      )}
    </>
  );
}

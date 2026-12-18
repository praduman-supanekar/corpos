export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total } = pagination;
  return (
    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm">
      <span className="text-slate-500">{total} total records</span>
      <div className="flex items-center gap-2">
        <button type="button" className="btn-secondary px-3 py-1" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
        <span className="text-slate-600">Page {page} of {totalPages}</span>
        <button type="button" className="btn-secondary px-3 py-1" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}

import Pagination from './Pagination';

export default function DataTable({
  columns, data, loading, emptyMessage = 'No data found',
  pagination, onPageChange, onRowClick, rowClassName,
}) {
  if (loading) {
    return (
      <div className="card flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 text-left font-medium text-slate-600">{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!data?.length ? (
              <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-500">{emptyMessage}</td></tr>
            ) : data.map((row, i) => (
              <tr
                key={row._id || row.id || i}
                className={`hover:bg-slate-50 ${onRowClick ? 'cursor-pointer' : ''} ${rowClassName?.(row) || ''}`}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3" onClick={col.stopPropagation ? (e) => e.stopPropagation() : undefined}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && onPageChange && <Pagination pagination={pagination} onPageChange={onPageChange} />}
    </div>
  );
}

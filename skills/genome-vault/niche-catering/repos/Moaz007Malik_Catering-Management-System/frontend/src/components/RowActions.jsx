import { Pencil, Trash2, Eye } from 'lucide-react';

export default function RowActions({ onView, onEdit, onDelete, canEdit = true, canDelete = true }) {
  return (
    <div className="flex items-center gap-1">
      {onView && (
        <button type="button" title="View" className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary" onClick={onView}>
          <Eye className="h-4 w-4" />
        </button>
      )}
      {canEdit && onEdit && (
        <button type="button" title="Edit" className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {canDelete && onDelete && (
        <button type="button" title="Delete" className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

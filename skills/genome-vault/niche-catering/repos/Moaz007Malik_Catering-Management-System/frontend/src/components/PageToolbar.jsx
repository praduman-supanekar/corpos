import { Search, Plus } from 'lucide-react';

export default function PageToolbar({ title, onSearch, onAdd, addLabel = 'Add New', canAdd = true, children }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {title && <h1 className="text-2xl font-bold">{title}</h1>}
      <div className="flex flex-wrap items-center gap-2">
        {onSearch && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search..."
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
        )}
        {children}
        {canAdd && onAdd && (
          <button type="button" className="btn-primary" onClick={onAdd}>
            <Plus className="h-4 w-4" /> {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}

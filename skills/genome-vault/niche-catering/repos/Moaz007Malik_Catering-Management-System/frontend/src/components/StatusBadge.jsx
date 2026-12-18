const statusColors = {
  pending: 'bg-slate-100 text-slate-700',
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-amber-100 text-amber-700',
  ready: 'bg-green-100 text-green-700',
  picked_up: 'bg-indigo-100 text-indigo-700',
  in_transit: 'bg-purple-100 text-purple-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  active: 'bg-green-100 text-green-700',
  draft: 'bg-slate-100 text-slate-600',
  archived: 'bg-slate-100 text-slate-500',
  closed: 'bg-red-100 text-red-700',
  waiting: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
};

export default function StatusBadge({ status }) {
  const label = (status || '').replace(/_/g, ' ');
  return (
    <span className={`badge capitalize ${statusColors[status] || 'bg-slate-100 text-slate-600'}`}>
      {label}
    </span>
  );
}

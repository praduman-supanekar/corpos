export default function StatCard({ title, value, subtitle, icon: Icon, color = 'primary', trend }) {
  const colors = {
    primary: 'bg-primary-50 text-primary',
    accent: 'bg-accent-50 text-accent',
    warning: 'bg-amber-50 text-amber-600',
    danger: 'bg-red-50 text-red-600',
  };
  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        {trend !== undefined && (
          <p className={`mt-1 text-xs font-medium ${trend >= 0 ? 'text-accent' : 'text-red-500'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </p>
        )}
      </div>
      {Icon && (
        <div className={`rounded-lg p-3 ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}

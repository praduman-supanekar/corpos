import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav className="mb-4 flex items-center gap-1 text-sm text-slate-500">
      <Link to="/" className="flex items-center hover:text-primary"><Home className="h-4 w-4" /></Link>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          <ChevronRight className="h-4 w-4" />
          {item.to ? <Link to={item.to} className="hover:text-primary">{item.label}</Link> : <span className="text-slate-800">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

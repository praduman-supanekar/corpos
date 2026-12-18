import { useState, useEffect } from 'react';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import { useConfig } from '../hooks/useAuth';
import { usePolling } from '../hooks/usePolling';

export default function QRMenuPage() {
  const { definitions } = useConfig();
  const locations = definitions?.systemSettings?.locations || [{ id: 'main_cafeteria', name: 'Main Cafeteria' }];
  const [location, setLocation] = useState('main_cafeteria');
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get(`/qr/display/${location}`).then((r) => setMenu(r.data.data)).catch(() => setMenu(null)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [location]);
  usePolling(load, 30000, [location]);

  return (
    <div>
      <Breadcrumbs items={[{ label: 'QR Daily Menu Display' }]} />
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-bold">Daily Menu Display</h1>
        <select className="input w-auto" value={location} onChange={(e) => setLocation(e.target.value)}>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <span className="text-sm text-slate-500">Auto-refreshes every 30s</span>
      </div>
      {loading ? (
        <div className="card py-12 text-center text-slate-500">Loading menu...</div>
      ) : menu ? (
        <div>
          <h2 className="mb-4 text-xl font-semibold">{menu.name}</h2>
          <p className="mb-4 text-sm text-slate-500">{menu.description}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(menu.items || []).map((item) => (
              <div key={item._id} className="card">
                <div className="flex justify-between">
                  <p className="font-medium">{item.name}</p>
                  <span className="font-semibold text-primary">${item.price?.toFixed(2)}</span>
                </div>
                <p className="mt-1 text-sm capitalize text-slate-500">{item.category}</p>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.dietaryLabels?.map((l) => <span key={l} className="badge bg-green-100 text-green-700">{l.replace(/_/g, ' ')}</span>)}
                  {item.allergens?.map((a) => <span key={a} className="badge bg-red-100 text-red-700">{a}</span>)}
                </div>
                {item.nutrition && <p className="mt-2 text-xs text-slate-500">{item.nutrition.calories} cal</p>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card py-12 text-center text-slate-500">No active menu for this location</div>
      )}
    </div>
  );
}

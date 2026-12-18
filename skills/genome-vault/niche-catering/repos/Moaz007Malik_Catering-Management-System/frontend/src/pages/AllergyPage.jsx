import { useState, useEffect } from 'react';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import { AlertTriangle } from 'lucide-react';
import { useConfig } from '../hooks/useAuth';

export default function AllergyPage() {
  const { definitions } = useConfig();
  const [menus, setMenus] = useState([]);
  const [selectedMenuId, setSelectedMenuId] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/allergy/info').then((r) => setData(r.data.data));
    api.get('/menus?status=active').then((r) => {
      setMenus(r.data.data || []);
      if (r.data.data?.[0]) setSelectedMenuId(r.data.data[0]._id);
    });
  }, []);

  useEffect(() => {
    if (selectedMenuId) {
      api.get(`/allergy/menu/${selectedMenuId}`).then((r) => setData(r.data.data));
    }
  }, [selectedMenuId]);

  const allergens = data?.allergens || definitions?.allergens?.allergens || [];
  const menu = data?.menu;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Food Allergy & Nutrition' }]} />
      <h1 className="mb-6 text-2xl font-bold">Allergy & Nutrition Display</h1>
      <div className="mb-6">
        <label className="label">Select Menu</label>
        <select className="input max-w-md" value={selectedMenuId} onChange={(e) => setSelectedMenuId(e.target.value)}>
          <option value="">General allergen info</option>
          {menus.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {allergens.map((a) => (
          <div key={a.id} className="card flex items-start gap-3">
            <div className={`rounded-lg p-2 ${a.severity === 'high' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium">{a.name}</p>
              <p className="text-sm text-slate-500">{a.description}</p>
            </div>
          </div>
        ))}
      </div>
      {menu && (
        <div className="card">
          <h2 className="mb-4 font-semibold">{menu.name} — Allergen & Nutrition Info</h2>
          <div className="space-y-4">
            {(menu.items || []).map((item) => (
              <div key={item._id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex justify-between">
                  <p className="font-medium">{item.name}</p>
                  <span className="text-sm">{item.nutrition?.calories} cal</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                {item.ingredients?.length > 0 && <p className="mt-2 text-xs"><strong>Ingredients:</strong> {item.ingredients.join(', ')}</p>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.allergens?.length ? item.allergens.map((a) => <span key={a} className="badge bg-red-100 text-red-700">Contains: {a}</span>) : <span className="badge bg-green-100 text-green-700">No listed allergens</span>}
                  {item.dietaryLabels?.map((l) => <span key={l} className="badge bg-blue-100 text-blue-700">{l.replace(/_/g, ' ')}</span>)}
                </div>
                {item.nutrition && (
                  <p className="mt-2 text-xs text-slate-500">
                    Protein {item.nutrition.protein}g · Carbs {item.nutrition.carbohydrates}g · Fat {item.nutrition.fat}g · Sodium {item.nutrition.sodium}mg
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {data?.standards && !menu && (
        <div className="card">
          <h2 className="mb-4 font-semibold">Daily Nutritional Values</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(data.standards.dailyValues || {}).map(([key, val]) => (
              <div key={key} className="rounded-lg bg-slate-50 p-3">
                <p className="text-sm capitalize text-slate-500">{key}</p>
                <p className="text-lg font-bold">{val.value} {val.unit}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

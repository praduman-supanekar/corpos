import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import StatCard from '../components/StatCard';
import { TrendChart, BarChartWidget } from '../components/Charts';
import { Activity, Trash2, Truck, Users, Download } from 'lucide-react';
import { downloadCSV, downloadJSON } from '../utils/export';
import { usePermissions } from '../hooks/useAuth';

export default function AnalyticsPage() {
  const { hasPermission } = usePermissions();
  const [overview, setOverview] = useState(null);
  const [meals, setMeals] = useState([]);
  const [waste, setWaste] = useState([]);
  const [delivery, setDelivery] = useState([]);
  const [activity, setActivity] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/analytics/meals?days=7'),
      api.get('/analytics/waste?days=7'),
      api.get('/analytics/delivery?days=7'),
      api.get('/analytics/activity?days=7'),
    ]).then(([o, m, w, d, a]) => {
      setOverview(o.data.data);
      setMeals(m.data.data || []);
      setWaste(w.data.data || []);
      setDelivery(d.data.data || []);
      setActivity(a.data.data || []);
    });
  }, []);

  const mealTrend = meals.reduce((acc, t) => {
    const date = t._id?.date;
    const existing = acc.find((a) => a.date === date);
    if (existing) existing[t._id?.meal] = t.count;
    else acc.push({ date, [t._id?.meal]: t.count });
    return acc;
  }, []);

  const handleExport = async (type, format) => {
    if (!hasPermission('analytics.export')) return;
    setExporting(true);
    try {
      const { data } = await api.get(`/analytics/export/${type}?format=${format}`);
      const rows = data.data?.data || [];
      const flat = rows.map((r) => {
        const o = { ...r };
        if (o._id) delete o._id;
        if (o.__v !== undefined) delete o.__v;
        return o;
      });
      if (format === 'csv') downloadCSV(flat, `${type}-${Date.now()}.csv`);
      else downloadJSON(flat, `${type}-${Date.now()}.json`);
      toast.success(`${type} exported as ${format}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Analytics & Reporting' }]} />
      <h1 className="mb-6 text-2xl font-bold">Analytics Dashboard</h1>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Meal Scans Today" value={overview?.mealScansToday ?? 0} icon={Activity} />
        <StatCard title="Orders Today" value={overview?.ordersToday ?? 0} icon={Truck} />
        <StatCard title="Waste Cost (Week)" value={`$${overview?.wasteThisWeek?.totalCost?.toFixed(0) ?? 0}`} icon={Trash2} color="warning" />
        <StatCard title="Active Users" value={overview?.activeUsers ?? 0} icon={Users} color="accent" />
      </div>
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <div className="card"><h2 className="mb-4 font-semibold">Meal Trends (7 days)</h2><TrendChart data={mealTrend} /></div>
        <div className="card"><h2 className="mb-4 font-semibold">Delivery Performance</h2>
          <BarChartWidget data={delivery.map((d) => ({ name: d._id, count: d.count }))} />
        </div>
        <div className="card"><h2 className="mb-4 font-semibold">User Activity by Module</h2>
          <BarChartWidget data={activity.map((a) => ({ name: a._id, count: a.count }))} />
        </div>
        <div className="card">
          <h2 className="mb-4 font-semibold">Export Reports</h2>
          {hasPermission('analytics.export') ? (
            <div className="flex flex-wrap gap-2">
              {['meals', 'waste', 'orders'].map((type) => (
                ['csv', 'json'].map((fmt) => (
                  <button key={`${type}-${fmt}`} type="button" disabled={exporting} className="btn-secondary text-xs capitalize" onClick={() => handleExport(type, fmt)}>
                    <Download className="h-3 w-3" /> {type} {fmt}
                  </button>
                ))
              ))}
            </div>
          ) : <p className="text-sm text-slate-500">You do not have export permission.</p>}
        </div>
      </div>
    </div>
  );
}

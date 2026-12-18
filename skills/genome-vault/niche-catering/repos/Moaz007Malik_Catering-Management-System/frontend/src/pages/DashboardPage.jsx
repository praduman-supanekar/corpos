import { useEffect, useState } from 'react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import Breadcrumbs from '../components/Breadcrumbs';
import { BarChartWidget } from '../components/Charts';
import { Utensils, Users, TrendingUp, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [mealStats, setMealStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview').catch(() => ({ data: { data: {} } })),
      api.get('/meal-count/dashboard').catch(() => ({ data: { data: {} } })),
    ]).then(([o, m]) => {
      setOverview(o.data.data);
      setMealStats(m.data.data);
    });
  }, []);

  const modules = [
    { path: '/meal-count', label: 'Meal Count', desc: 'Track breakfast & lunch consumption', color: 'bg-blue-500' },
    { path: '/waste', label: 'WINNOW Waste', desc: 'Food waste management', color: 'bg-amber-500' },
    { path: '/nutrition', label: 'Nutritics', desc: 'Nutritional analysis', color: 'bg-green-500' },
    { path: '/delivery', label: 'Delivery', desc: 'Order tracking & delivery', color: 'bg-purple-500' },
    { path: '/menus', label: 'Menus', desc: 'Digital menu management', color: 'bg-indigo-500' },
    { path: '/surveys', label: 'Surveys', desc: 'Feedback & polls', color: 'bg-pink-500' },
  ];

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Dashboard' }]} />
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Breakfast Today" value={mealStats?.todayBreakfast ?? '—'} icon={Utensils} color="primary" />
        <StatCard title="Lunch Today" value={mealStats?.todayLunch ?? '—'} icon={Utensils} color="accent" />
        <StatCard title="Active Employees" value={mealStats?.activeEmployees ?? overview?.activeUsers ?? '—'} icon={Users} color="primary" />
        <StatCard title="Meal Utilization" value={mealStats?.mealUtilization != null ? `${mealStats.mealUtilization}%` : '—'} icon={TrendingUp} color="accent" />
      </div>
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 font-semibold">Department Breakdown</h2>
          {mealStats?.departmentStats?.length > 0 ? (
            <BarChartWidget data={mealStats.departmentStats.map((d) => ({ name: d.department, count: d.count }))} />
          ) : <p className="text-sm text-slate-500">No data available</p>}
        </div>
        <div className="card">
          <h2 className="mb-4 font-semibold">Quick Stats</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Orders Today</span><span className="font-medium">{overview?.ordersToday ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Meal Scans Today</span><span className="font-medium">{overview?.mealScansToday ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Waste Cost (Week)</span><span className="font-medium">${overview?.wasteThisWeek?.totalCost?.toFixed(2) ?? '0.00'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Survey Responses (Week)</span><span className="font-medium">{overview?.surveyResponsesThisWeek ?? 0}</span></div>
          </div>
        </div>
      </div>
      <h2 className="mb-4 text-lg font-semibold">Modules</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <Link key={m.path} to={m.path} className="card flex items-start gap-4 transition-shadow hover:shadow-md">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${m.color} text-white`}>
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium">{m.label}</p>
              <p className="text-sm text-slate-500">{m.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

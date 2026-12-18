import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

function StatCard({ icon, label, value, sub, loading, color = 'primary' }) {
  const colorMap = {
    primary: { bg: 'bg-primary/10',      text: 'text-primary' },
    amber:   { bg: 'bg-amber-500/10',    text: 'text-amber-600' },
    green:   { bg: 'bg-emerald-500/10',  text: 'text-emerald-600' },
    red:     { bg: 'bg-error/10',        text: 'text-error' },
    purple:  { bg: 'bg-purple-500/10',   text: 'text-purple-600' },
    blue:    { bg: 'bg-blue-500/10',     text: 'text-blue-600' },
  };
  const { bg, text } = colorMap[color] ?? colorMap.primary;

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-5 transition-colors hover:bg-surface-container">
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-4`}>
        <span className={`material-symbols-outlined text-[20px] ${text}`}>{icon}</span>
      </div>
      {loading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-7 w-16 bg-surface-variant rounded-lg" />
          <div className="h-4 w-24 bg-surface-variant rounded-lg" />
        </div>
      ) : (
        <>
          <p className={`text-2xl font-bold ${text}`}>{value ?? '—'}</p>
          <p className="text-[13px] font-semibold text-on-surface mt-0.5">{label}</p>
          {sub && <p className="text-[12px] text-on-surface-variant mt-0.5">{sub}</p>}
        </>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'Admin';

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [year, month] = selectedMonth ? selectedMonth.split('-') : ['', ''];
      const res = await api.get(`/admin/stats?month=${month}&year=${year}`);
      setStats(res.data.data.stats);
    } catch (error) {
      console.error(error);
      setError('Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-1">
            Welcome, {firstName}
          </h1>
          <p className="font-body-lg text-on-surface-variant">
            Real-time overview of the Veloura platform.
          </p>
        </div>
        
        <div className="flex items-center gap-2 bg-surface-container-lowest border border-surface-variant rounded-xl p-2 shadow-[0_4px_20px_rgba(91,58,94,0.05)]">
          <span className="material-symbols-outlined text-on-surface-variant ml-2">calendar_month</span>
          <input 
            type="month" 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent border-none text-on-surface font-label-md focus:ring-0 cursor-pointer outline-none"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
          <span className="material-symbols-outlined text-[18px]">error</span>
          <p className="text-[13px] flex-1">{error}</p>
          <button onClick={fetchStats} className="text-[12px] font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {/* Users */}
      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant/60 mb-3 px-1">
          Users
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="group"               label="Total Users"   value={stats?.users.total}     loading={loading} color="primary" />
          <StatCard icon="person"              label="Customers"     value={stats?.users.customers} loading={loading} color="blue" />
          <StatCard icon="storefront"          label="Salon Owners"  value={stats?.users.owners}    loading={loading} color="purple" />
          <StatCard icon="admin_panel_settings" label="Admins"       value={stats?.users.admins}    loading={loading} color="amber" />
        </div>
      </section>

      {/* Platform */}
      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant/60 mb-3 px-1">
          Platform
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="storefront"    label="Total Salons"   value={stats?.salons}            loading={loading} color="purple" />
          <StatCard icon="category"      label="Categories"     value={stats?.categories}         loading={loading} color="primary" />
          <StatCard icon="calendar_month" label="Total Bookings" value={stats?.bookings.total}    loading={loading} color="blue" />
          <StatCard
            icon="payments"
            label="Revenue"
            value={stats ? `₹${stats.revenue.toFixed(2)}` : null}
            sub={selectedMonth ? "for selected month" : "lifetime"}
            loading={loading}
            color="green"
          />
        </div>
      </section>

      {/* Booking status */}
      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant/60 mb-3 px-1">
          Booking Status
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="pending"      label="Pending"   value={stats?.bookings.pending}   loading={loading} color="amber" />
          <StatCard icon="check_circle" label="Confirmed" value={stats?.bookings.confirmed} loading={loading} color="blue" />
          <StatCard icon="done_all"     label="Completed" value={stats?.bookings.completed} loading={loading} color="green" />
          <StatCard icon="cancel"       label="Cancelled" value={stats?.bookings.cancelled} loading={loading} color="red" />
        </div>
      </section>
    </div>
  );
}

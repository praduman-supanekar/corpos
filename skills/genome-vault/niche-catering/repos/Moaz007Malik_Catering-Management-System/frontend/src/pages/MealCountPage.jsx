import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageToolbar from '../components/PageToolbar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import StatCard from '../components/StatCard';
import { BarChartWidget, TrendChart } from '../components/Charts';
import { Sunrise, Sun, Users, TrendingUp, Scan, Download } from 'lucide-react';
import { useList, createItem, updateItem, deleteItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';
import { usePolling } from '../hooks/usePolling';
import { downloadCSV } from '../utils/export';

const emptyCard = { cardId: '', rfidTag: '', userId: '', department: 'Engineering', location: 'main_cafeteria', isActive: true };
const emptyScan = { cardId: '', mealType: 'lunch', location: 'main_cafeteria' };

export default function MealCountPage() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const { items: cards, pagination: cardPagination, loading: cardsLoading, setPage: setCardPage, refresh: refreshCards } = useList('/meal-count/cards');
  const { items: scans, pagination: scanPagination, loading: scansLoading, setPage: setScanPage, refresh: refreshScans } = useList('/meal-count/scans', { limit: 10 });
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [users, setUsers] = useState([]);
  const [cardModal, setCardModal] = useState(null);
  const [scanModal, setScanModal] = useState(false);
  const [cardForm, setCardForm] = useState(emptyCard);
  const [scanForm, setScanForm] = useState(emptyScan);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const locations = definitions?.systemSettings?.locations || [];
  const departments = definitions?.systemSettings?.departments || [];

  const loadDashboard = () => {
    Promise.all([
      api.get('/meal-count/dashboard'),
      api.get('/meal-count/trends?period=weekly'),
    ]).then(([s, t]) => { setStats(s.data.data); setTrends(t.data.data || []); });
  };

  useEffect(() => { loadDashboard(); api.get('/users?limit=100&role=employee').then((r) => setUsers(r.data.data || [])); }, []);
  usePolling(loadDashboard, 10000, [tab]);

  const trendData = trends.reduce((acc, t) => {
    const existing = acc.find((a) => a.date === t.date);
    if (existing) existing[t.mealType] = t.count;
    else acc.push({ date: t.date, [t.mealType]: t.count });
    return acc;
  }, []);

  const saveCard = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (cardModal === 'create') await createItem('/meal-count/cards', cardForm);
      else await updateItem('/meal-count/cards', cardModal, cardForm);
      toast.success('Card saved');
      setCardModal(null);
      refreshCards();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const recordScan = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/meal-count/scan', scanForm);
      toast.success('Scan recorded');
      setScanModal(false);
      refreshScans();
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Scan failed');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'cards', label: 'Employee Cards' },
    { id: 'scans', label: 'Scan Logs' },
  ];

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Meal Count Dashboard' }]} />
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`btn ${tab === t.id ? 'btn-primary' : 'btn-secondary'}`}>{t.label}</button>
        ))}
        {tab === 'cards' && hasPermission('cards.manage') && (
          <button type="button" className="btn-primary ml-auto" onClick={() => { setCardForm(emptyCard); setCardModal('create'); }}>Add Card</button>
        )}
        {hasPermission('meal_count.manage') && (
          <button type="button" className="btn-secondary" onClick={() => setScanModal(true)}><Scan className="h-4 w-4" /> Record Scan</button>
        )}
        {hasPermission('meal_count.export') && (
          <button type="button" className="btn-secondary" onClick={() => { downloadCSV(scans, `scans-${Date.now()}.csv`); toast.success('Exported'); }}><Download className="h-4 w-4" /> Export</button>
        )}
      </div>
      {tab === 'dashboard' && (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Breakfast Today" value={stats?.todayBreakfast ?? 0} icon={Sunrise} color="primary" />
            <StatCard title="Lunch Today" value={stats?.todayLunch ?? 0} icon={Sun} color="accent" />
            <StatCard title="Active Employees" value={stats?.activeEmployees ?? 0} icon={Users} />
            <StatCard title="Utilization %" value={`${stats?.mealUtilization ?? 0}%`} icon={TrendingUp} color="accent" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card"><h2 className="mb-4 font-semibold">Consumption Trends</h2><TrendChart data={trendData} /></div>
            <div className="card"><h2 className="mb-4 font-semibold">By Department</h2>
              {stats?.departmentStats?.length > 0 ? <BarChartWidget data={stats.departmentStats.map((d) => ({ name: d.department, count: d.count }))} /> : <p className="text-sm text-slate-500">No data</p>}
            </div>
          </div>
        </>
      )}
      {tab === 'cards' && (
        <DataTable loading={cardsLoading} data={cards} pagination={cardPagination} onPageChange={setCardPage} columns={[
          { key: 'cardId', label: 'Card ID' },
          { key: 'rfidTag', label: 'RFID' },
          { key: 'user', label: 'Employee', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : '—' },
          { key: 'department', label: 'Department' },
          { key: 'isActive', label: 'Status', render: (r) => r.isActive ? 'Active' : 'Inactive' },
          { key: 'actions', label: '', stopPropagation: true, render: (r) => (
            <RowActions onEdit={() => { setCardForm({ ...r, userId: r.userId?._id || r.userId }); setCardModal(r._id); }} onDelete={() => setDeleteId(r._id)} canEdit={hasPermission('cards.manage')} canDelete={hasPermission('cards.manage')} />
          )},
        ]} />
      )}
      {tab === 'scans' && (
        <DataTable loading={scansLoading} data={scans} pagination={scanPagination} onPageChange={setScanPage} columns={[
          { key: 'cardId', label: 'Card' },
          { key: 'mealType', label: 'Meal', render: (r) => <span className="capitalize">{r.mealType}</span> },
          { key: 'department', label: 'Department' },
          { key: 'scannedAt', label: 'Time', render: (r) => new Date(r.scannedAt).toLocaleString() },
        ]} />
      )}
      <Modal open={!!cardModal} onClose={() => setCardModal(null)} title={cardModal === 'create' ? 'Add Employee Card' : 'Edit Card'}>
        <form onSubmit={saveCard} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Card ID</label><input className="input" required value={cardForm.cardId} onChange={(e) => setCardForm({ ...cardForm, cardId: e.target.value })} /></div>
            <div><label className="label">RFID Tag</label><input className="input" value={cardForm.rfidTag || ''} onChange={(e) => setCardForm({ ...cardForm, rfidTag: e.target.value })} /></div>
          </div>
          <div><label className="label">Employee</label>
            <select className="input" required value={cardForm.userId} onChange={(e) => setCardForm({ ...cardForm, userId: e.target.value })}>
              <option value="">Select employee</option>
              {users.map((u) => <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Department</label>
              <select className="input" value={cardForm.department} onChange={(e) => setCardForm({ ...cardForm, department: e.target.value })}>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div><label className="label">Location</label>
              <select className="input" value={cardForm.location} onChange={(e) => setCardForm({ ...cardForm, location: e.target.value })}>
                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setCardModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
      <Modal open={scanModal} onClose={() => setScanModal(false)} title="Record Meal Scan">
        <form onSubmit={recordScan} className="space-y-4">
          <div><label className="label">Card ID</label><input className="input" required value={scanForm.cardId} onChange={(e) => setScanForm({ ...scanForm, cardId: e.target.value })} list="card-ids" />
            <datalist id="card-ids">{cards.map((c) => <option key={c._id} value={c.cardId} />)}</datalist>
          </div>
          <div><label className="label">Meal Type</label>
            <select className="input" value={scanForm.mealType} onChange={(e) => setScanForm({ ...scanForm, mealType: e.target.value })}>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
            </select>
          </div>
          <div><label className="label">Location</label>
            <select className="input" value={scanForm.location} onChange={(e) => setScanForm({ ...scanForm, location: e.target.value })}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setScanModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Record Scan</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this card?" onCancel={() => setDeleteId(null)} onConfirm={async () => { await deleteItem('/meal-count/cards', deleteId); setDeleteId(null); refreshCards(); toast.success('Deleted'); }} danger />
    </div>
  );
}

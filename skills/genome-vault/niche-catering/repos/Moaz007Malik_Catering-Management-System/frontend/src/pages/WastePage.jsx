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
import { Trash2, DollarSign, Scale, Download } from 'lucide-react';
import { useList, createItem, updateItem, deleteItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';
import { downloadCSV } from '../utils/export';

const emptyRecord = { category: 'preparation', quantity: '', unit: 'kg', cost: '', location: 'main_cafeteria', kitchen: '', description: '' };

export default function WastePage() {
  const { items, pagination, loading, setPage, setSearch, refresh } = useList('/waste');
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [dashboard, setDashboard] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyRecord);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const categories = definitions?.systemSettings?.wasteCategories || [];
  const locations = definitions?.systemSettings?.locations || [];

  const loadDashboard = () => api.get('/waste/dashboard?period=weekly').then((r) => setDashboard(r.data.data));
  useEffect(() => { loadDashboard(); }, []);

  const openCreate = () => { setForm(emptyRecord); setModal('create'); };
  const openEdit = (r) => { setForm({ ...r, quantity: r.quantity, cost: r.cost }); setModal(r._id); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, quantity: Number(form.quantity), cost: Number(form.cost || 0) };
      if (modal === 'create') await createItem('/waste', payload);
      else await updateItem('/waste', modal, payload);
      toast.success('Waste record saved');
      setModal(null);
      refresh();
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const { data } = await api.get('/analytics/export/waste?format=csv');
      downloadCSV(data.data?.data || items, `waste-${Date.now()}.csv`);
      toast.success('Export downloaded');
    } catch {
      downloadCSV(items, `waste-${Date.now()}.csv`);
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'WINNOW Waste Management' }]} />
      <PageToolbar title="WINNOW Smart Food Waste" onSearch={setSearch} onAdd={openCreate} addLabel="Record Waste" canAdd={hasPermission('waste.manage')}>
        {hasPermission('waste.export') && <button type="button" className="btn-secondary" onClick={handleExport}><Download className="h-4 w-4" /> Export</button>}
      </PageToolbar>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Waste (kg)" value={dashboard?.totals?.totalQuantity?.toFixed(1) ?? 0} icon={Scale} color="warning" />
        <StatCard title="Total Cost" value={`$${dashboard?.totals?.totalCost?.toFixed(2) ?? '0.00'}`} icon={DollarSign} color="danger" />
        <StatCard title="Records" value={dashboard?.totals?.count ?? 0} icon={Trash2} />
      </div>
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <div className="card"><h2 className="mb-4 font-semibold">Waste by Category</h2>
          <BarChartWidget data={(dashboard?.byCategory || []).map((c) => ({ name: c.category?.replace(/_/g, ' '), count: c.quantity }))} dataKey="count" />
        </div>
        <div className="card"><h2 className="mb-4 font-semibold">Waste Trends</h2>
          <TrendChart data={(dashboard?.trends || []).map((t) => ({ date: t.date, count: t.quantity }))} />
        </div>
      </div>
      <DataTable loading={loading} data={items} pagination={pagination} onPageChange={setPage} columns={[
        { key: 'category', label: 'Category', render: (r) => <span className="capitalize">{r.category?.replace(/_/g, ' ')}</span> },
        { key: 'quantity', label: 'Quantity', render: (r) => `${r.quantity} ${r.unit}` },
        { key: 'cost', label: 'Cost', render: (r) => `$${r.cost?.toFixed(2)}` },
        { key: 'location', label: 'Location', render: (r) => r.location?.replace(/_/g, ' ') },
        { key: 'recordedAt', label: 'Date', render: (r) => new Date(r.recordedAt).toLocaleDateString() },
        { key: 'actions', label: '', stopPropagation: true, render: (r) => (
          <RowActions onEdit={() => openEdit(r)} onDelete={() => setDeleteId(r._id)} canEdit={hasPermission('waste.manage')} canDelete={hasPermission('waste.manage')} />
        )},
      ]} />
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Record Waste' : 'Edit Waste Record'}>
        <form onSubmit={save} className="space-y-4">
          <div><label className="label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label">Quantity</label><input className="input" type="number" step="0.1" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></div>
            <div><label className="label">Unit</label><input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
            <div><label className="label">Cost ($)</label><input className="input" type="number" step="0.01" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></div>
          </div>
          <div><label className="label">Location</label>
            <select className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this waste record?" onCancel={() => setDeleteId(null)} onConfirm={async () => { await deleteItem('/waste', deleteId); setDeleteId(null); refresh(); loadDashboard(); toast.success('Deleted'); }} danger />
    </div>
  );
}

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import StatusBadge from '../components/StatusBadge';
import { useList, createItem, updateItem, deleteItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';
import { usePolling } from '../hooks/usePolling';

const emptyStation = { name: '', location: 'main_cafeteria', description: '', avgPrepTime: 10, maxQueueSize: 20, isActive: true };

export default function StationsPage() {
  const { items: stations, loading, refresh } = useList('/stations');
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [selectedId, setSelectedId] = useState(null);
  const [queue, setQueue] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyStation);
  const [deleteId, setDeleteId] = useState(null);
  const [joinModal, setJoinModal] = useState(false);
  const [orderNote, setOrderNote] = useState('');
  const [saving, setSaving] = useState(false);

  const locations = definitions?.systemSettings?.locations || [];

  const loadQueue = () => {
    if (selectedId) api.get(`/stations/${selectedId}/queue`).then((r) => setQueue(r.data.data));
  };

  useEffect(() => {
    if (stations.length && !selectedId) setSelectedId(stations[0]._id);
  }, [stations, selectedId]);

  useEffect(() => { loadQueue(); }, [selectedId]);
  usePolling(loadQueue, 5000, [selectedId]);

  const saveStation = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'create') await createItem('/stations', form);
      else await updateItem('/stations', modal, form);
      toast.success('Station saved');
      setModal(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const joinQueue = async () => {
    try {
      await api.post(`/stations/${selectedId}/join-queue`, { items: [{ name: 'Station Order', quantity: 1, price: 0 }], notes: orderNote });
      toast.success('Joined queue');
      setJoinModal(false);
      loadQueue();
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const updateQueueStatus = async (entryId, status) => {
    try {
      await api.patch(`/stations/queue/${entryId}`, { status });
      toast.success('Queue updated');
      loadQueue();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Live Station Ordering' }]} />
      <div className="mb-4 flex flex-wrap gap-2">
        {hasPermission('station.manage') && (
          <button type="button" className="btn-primary" onClick={() => { setForm(emptyStation); setModal('create'); }}>Add Station</button>
        )}
        {hasPermission('orders.create') && selectedId && (
          <button type="button" className="btn-secondary" onClick={() => setJoinModal(true)}>Join Queue</button>
        )}
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {stations.map((s) => (
          <div key={s._id} role="button" tabIndex={0} onClick={() => setSelectedId(s._id)} onKeyDown={(e) => e.key === 'Enter' && setSelectedId(s._id)} className={`card cursor-pointer text-left ${selectedId === s._id ? 'ring-2 ring-primary' : ''}`}>
            <div className="flex justify-between">
              <p className="font-medium">{s.name}</p>
              {hasPermission('station.manage') && (
                <div onClick={(e) => e.stopPropagation()}>
                  <RowActions onEdit={() => { setForm(s); setModal(s._id); }} onDelete={() => setDeleteId(s._id)} canEdit canDelete />
                </div>
              )}
            </div>
            <p className="text-sm text-slate-500">{s.location?.replace(/_/g, ' ')}</p>
            <p className="mt-2 text-sm">Queue: <strong>{s.currentQueue}</strong> · Avg: <strong>{s.avgPrepTime}min</strong></p>
          </div>
        ))}
      </div>
      {queue && (
        <div className="card">
          <div className="mb-4 flex justify-between">
            <h2 className="font-semibold">{queue.station?.name} — Live Queue ({queue.queueLength})</h2>
            <span className="text-xs text-slate-500">Polling every 5s</span>
          </div>
          <DataTable data={queue.queue || []} columns={[
            { key: 'position', label: '#' },
            { key: 'user', label: 'Customer', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : 'Guest' },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'estimatedWait', label: 'Est. Wait', render: (r) => `${r.estimatedWait} min` },
            { key: 'actions', label: '', stopPropagation: true, render: (r) => hasPermission('station.manage') && (
              <div className="flex gap-1 text-xs">
                {r.status === 'waiting' && <button type="button" className="text-primary" onClick={() => updateQueueStatus(r._id, 'preparing')}>Start</button>}
                {r.status === 'preparing' && <button type="button" className="text-primary" onClick={() => updateQueueStatus(r._id, 'ready')}>Ready</button>}
                {r.status === 'ready' && <button type="button" className="text-primary" onClick={() => updateQueueStatus(r._id, 'completed')}>Complete</button>}
              </div>
            )},
          ]} emptyMessage="Queue is empty" />
        </div>
      )}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Add Station' : 'Edit Station'}>
        <form onSubmit={saveStation} className="space-y-4">
          <div><label className="label">Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Location</label>
            <select className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Avg Prep (min)</label><input className="input" type="number" value={form.avgPrepTime} onChange={(e) => setForm({ ...form, avgPrepTime: Number(e.target.value) })} /></div>
            <div><label className="label">Max Queue</label><input className="input" type="number" value={form.maxQueueSize} onChange={(e) => setForm({ ...form, maxQueueSize: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
      <Modal open={joinModal} onClose={() => setJoinModal(false)} title="Join Queue">
        <div className="space-y-4">
          <div><label className="label">Notes</label><input className="input" value={orderNote} onChange={(e) => setOrderNote(e.target.value)} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setJoinModal(false)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={joinQueue}>Join</button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete station?" onCancel={() => setDeleteId(null)} onConfirm={async () => { await deleteItem('/stations', deleteId); setDeleteId(null); refresh(); toast.success('Deleted'); }} danger />
    </div>
  );
}

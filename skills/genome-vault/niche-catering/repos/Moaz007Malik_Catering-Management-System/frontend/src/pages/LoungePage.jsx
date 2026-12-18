import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageToolbar from '../components/PageToolbar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import { useList, createItem, updateItem, deleteItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';
import { usePolling } from '../hooks/usePolling';

const emptyScreen = { name: '', location: 'main_cafeteria', rotationInterval: 30, isActive: true, playlist: [] };
const emptyContent = { type: 'announcement', title: '', content: { text: '' }, duration: 30, priority: 0, isActive: true };

export default function LoungePage() {
  const { items, pagination, loading, setPage, setSearch, refresh } = useList('/lounge/screens');
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [selectedId, setSelectedId] = useState(null);
  const [display, setDisplay] = useState(null);
  const [screenModal, setScreenModal] = useState(null);
  const [contentModal, setContentModal] = useState(false);
  const [screenForm, setScreenForm] = useState(emptyScreen);
  const [contentForm, setContentForm] = useState(emptyContent);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const locations = definitions?.systemSettings?.locations || [];
  const contentTypes = definitions?.systemSettings?.loungeContentTypes || [];

  const loadDisplay = () => {
    if (selectedId) api.get(`/lounge/screens/${selectedId}/display`).then((r) => setDisplay(r.data.data));
  };

  useEffect(() => { if (items.length && !selectedId) setSelectedId(items[0]._id); }, [items, selectedId]);
  useEffect(() => { loadDisplay(); }, [selectedId]);
  usePolling(loadDisplay, 30000, [selectedId]);

  const saveScreen = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (screenModal === 'create') await createItem('/lounge/screens', screenForm);
      else await updateItem('/lounge/screens', screenModal, screenForm);
      toast.success('Screen saved');
      setScreenModal(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const addContent = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/lounge/screens/${selectedId}/content`, contentForm);
      toast.success('Content added');
      setContentModal(false);
      loadDisplay();
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const removeContent = async (contentId) => {
    try {
      await api.delete(`/lounge/screens/${selectedId}/content/${contentId}`);
      toast.success('Content removed');
      loadDisplay();
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Lounge Screen Management' }]} />
      <PageToolbar title="Lounge Screens" onSearch={setSearch} onAdd={() => { setScreenForm(emptyScreen); setScreenModal('create'); }} addLabel="Add Screen" canAdd={hasPermission('lounge.manage')} />
      <DataTable loading={loading} data={items} pagination={pagination} onPageChange={setPage} onRowClick={(s) => setSelectedId(s._id)} rowClassName={(s) => selectedId === s._id ? 'bg-primary-50' : ''} columns={[
        { key: 'name', label: 'Screen' },
        { key: 'location', label: 'Location', render: (r) => r.location?.replace(/_/g, ' ') },
        { key: 'playlist', label: 'Items', render: (r) => r.playlist?.length ?? 0 },
        { key: 'rotationInterval', label: 'Rotation', render: (r) => `${r.rotationInterval}s` },
        { key: 'actions', label: '', stopPropagation: true, render: (r) => (
          <RowActions onEdit={() => { setScreenForm(r); setScreenModal(r._id); }} onDelete={() => setDeleteId(r._id)} canEdit={hasPermission('lounge.manage')} canDelete={hasPermission('lounge.manage')} />
        )},
      ]} />
      {display && (
        <div className="card mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Live Preview: {display.screen?.name}</h2>
            <div className="flex gap-2">
              {hasPermission('lounge.manage') && selectedId && (
                <button type="button" className="btn-primary" onClick={() => setContentModal(true)}>Add Content</button>
              )}
              <span className="text-xs text-slate-500 self-center">Polling every 30s</span>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(display.content || []).map((item) => (
              <div key={item._id} className={`rounded-lg border p-4 ${item.type === 'emergency' ? 'border-red-300 bg-red-50' : 'border-slate-200'}`}>
                <span className="badge bg-slate-100 capitalize">{item.type?.replace(/_/g, ' ')}</span>
                <p className="mt-2 font-medium">{item.title}</p>
                {item.content?.text && <p className="mt-1 text-sm text-slate-600">{item.content.text}</p>}
                {hasPermission('lounge.manage') && item._id && (
                  <button type="button" className="mt-2 text-xs text-red-600 hover:underline" onClick={() => removeContent(item._id)}>Remove</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      <Modal open={!!screenModal} onClose={() => setScreenModal(null)} title={screenModal === 'create' ? 'Add Screen' : 'Edit Screen'}>
        <form onSubmit={saveScreen} className="space-y-4">
          <div><label className="label">Name</label><input className="input" required value={screenForm.name} onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })} /></div>
          <div><label className="label">Location</label>
            <select className="input" value={screenForm.location} onChange={(e) => setScreenForm({ ...screenForm, location: e.target.value })}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div><label className="label">Rotation (seconds)</label><input className="input" type="number" value={screenForm.rotationInterval} onChange={(e) => setScreenForm({ ...screenForm, rotationInterval: Number(e.target.value) })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setScreenModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
      <Modal open={contentModal} onClose={() => setContentModal(false)} title="Add Content">
        <form onSubmit={addContent} className="space-y-4">
          <div><label className="label">Type</label>
            <select className="input" value={contentForm.type} onChange={(e) => setContentForm({ ...contentForm, type: e.target.value })}>
              {contentTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div><label className="label">Title</label><input className="input" required value={contentForm.title} onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })} /></div>
          <div><label className="label">Text Content</label><textarea className="input" rows={3} value={contentForm.content?.text || ''} onChange={(e) => setContentForm({ ...contentForm, content: { text: e.target.value } })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Duration (s)</label><input className="input" type="number" value={contentForm.duration} onChange={(e) => setContentForm({ ...contentForm, duration: Number(e.target.value) })} /></div>
            <div><label className="label">Priority</label><input className="input" type="number" value={contentForm.priority} onChange={(e) => setContentForm({ ...contentForm, priority: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setContentModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Add</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete screen?" onCancel={() => setDeleteId(null)} onConfirm={async () => { await deleteItem('/lounge/screens', deleteId); setDeleteId(null); refresh(); toast.success('Deleted'); }} danger />
    </div>
  );
}

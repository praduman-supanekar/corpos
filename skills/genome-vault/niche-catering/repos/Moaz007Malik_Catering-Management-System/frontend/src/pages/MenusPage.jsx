import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageToolbar from '../components/PageToolbar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import StatusBadge from '../components/StatusBadge';
import { useList, createItem, updateItem, deleteItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';

const emptyMenu = { name: '', description: '', location: 'main_cafeteria', status: 'draft', items: [] };
const emptyItem = { name: '', description: '', category: 'lunch', price: 0, allergens: [], dietaryLabels: [], isAvailable: true };

export default function MenusPage() {
  const { items, pagination, loading, setPage, setSearch, refresh } = useList('/menus');
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [selected, setSelected] = useState(null);
  const [menuModal, setMenuModal] = useState(null);
  const [itemModal, setItemModal] = useState(null);
  const [menuForm, setMenuForm] = useState(emptyMenu);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const categories = definitions?.menuTypes?.categories || [];
  const dietaryLabels = definitions?.menuTypes?.dietaryLabels || [];
  const allergens = definitions?.allergens?.allergens || definitions?.foodAllergens?.allergens || [];
  const locations = definitions?.systemSettings?.locations || [];

  const openCreateMenu = () => { setMenuForm(emptyMenu); setMenuModal('create'); };
  const openEditMenu = (m) => { setMenuForm({ ...m }); setMenuModal(m._id); };

  const saveMenu = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (menuModal === 'create') await createItem('/menus', menuForm);
      else await updateItem('/menus', menuModal, menuForm);
      toast.success('Menu saved');
      setMenuModal(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const archiveMenu = async (id) => {
    try {
      await api.patch(`/menus/${id}/archive`);
      toast.success('Menu archived');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Archive failed');
    }
  };

  const addItem = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const items = [...(selected.items || []), { ...itemForm, price: Number(itemForm.price) }];
      const updated = await updateItem('/menus', selected._id, { items });
      setSelected(updated);
      setItemModal(false);
      toast.success('Item added');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (itemId) => {
    const items = selected.items.filter((i) => i._id !== itemId);
    const updated = await updateItem('/menus', selected._id, { items });
    setSelected(updated);
    refresh();
    toast.success('Item removed');
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Digital Menu Management' }]} />
      <PageToolbar title="Menu Management" onSearch={setSearch} onAdd={openCreateMenu} addLabel="Create Menu" canAdd={hasPermission('menu.manage')} />
      <DataTable
        loading={loading}
        data={items}
        pagination={pagination}
        onPageChange={setPage}
        onRowClick={(m) => setSelected(m)}
        rowClassName={(m) => selected?._id === m._id ? 'bg-primary-50' : ''}
        columns={[
          { key: 'name', label: 'Menu Name' },
          { key: 'location', label: 'Location', render: (r) => r.location?.replace(/_/g, ' ') },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'items', label: 'Items', render: (r) => r.items?.length ?? 0 },
          { key: 'actions', label: '', stopPropagation: true, render: (r) => (
            <div className="flex gap-1">
              <RowActions onEdit={() => openEditMenu(r)} onDelete={() => setDeleteId(r._id)} canEdit={hasPermission('menu.manage')} canDelete={hasPermission('menu.manage')} />
              {hasPermission('menu.manage') && r.status !== 'archived' && (
                <button type="button" className="text-xs text-amber-600 hover:underline" onClick={() => archiveMenu(r._id)}>Archive</button>
              )}
            </div>
          )},
        ]}
      />
      {selected && (
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{selected.name} — Items</h2>
            {hasPermission('menu.manage') && (
              <button type="button" className="btn-primary" onClick={() => { setItemForm(emptyItem); setItemModal(true); }}>Add Item</button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(selected.items || []).map((item) => (
              <div key={item._id} className="card">
                <div className="flex justify-between">
                  <p className="font-medium">{item.name}</p>
                  <span className="font-semibold text-primary">${item.price?.toFixed(2)}</span>
                </div>
                <p className="text-sm capitalize text-slate-500">{item.category}</p>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {item.dietaryLabels?.map((l) => <span key={l} className="badge bg-green-100 text-green-700">{l.replace(/_/g, ' ')}</span>)}
                </div>
                {hasPermission('menu.manage') && (
                  <button type="button" className="mt-3 text-xs text-red-600 hover:underline" onClick={() => removeItem(item._id)}>Remove</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      <Modal open={!!menuModal} onClose={() => setMenuModal(null)} title={menuModal === 'create' ? 'Create Menu' : 'Edit Menu'} size="lg">
        <form onSubmit={saveMenu} className="space-y-4">
          <div><label className="label">Name</label><input className="input" required value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} /></div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={menuForm.description} onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Location</label>
              <select className="input" value={menuForm.location} onChange={(e) => setMenuForm({ ...menuForm, location: e.target.value })}>
                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div><label className="label">Status</label>
              <select className="input" value={menuForm.status} onChange={(e) => setMenuForm({ ...menuForm, status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setMenuModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
      <Modal open={itemModal} onClose={() => setItemModal(false)} title="Add Menu Item">
        <form onSubmit={addItem} className="space-y-4">
          <div><label className="label">Name</label><input className="input" required value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} /></div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Category</label>
              <select className="input" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label">Price ($)</label><input className="input" type="number" step="0.01" value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} /></div>
          </div>
          <div><label className="label">Dietary Labels</label>
            <div className="flex flex-wrap gap-2">
              {dietaryLabels.map((l) => (
                <label key={l.id} className="flex items-center gap-1 text-sm">
                  <input type="checkbox" checked={itemForm.dietaryLabels?.includes(l.id)} onChange={(e) => {
                    const labels = e.target.checked ? [...(itemForm.dietaryLabels || []), l.id] : itemForm.dietaryLabels.filter((x) => x !== l.id);
                    setItemForm({ ...itemForm, dietaryLabels: labels });
                  }} /> {l.name}
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setItemModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Add Item</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this menu?" onCancel={() => setDeleteId(null)} onConfirm={async () => { await deleteItem('/menus', deleteId); setDeleteId(null); if (selected?._id === deleteId) setSelected(null); refresh(); toast.success('Deleted'); }} danger />
    </div>
  );
}

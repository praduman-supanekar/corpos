import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Breadcrumbs from '../components/Breadcrumbs';
import PageToolbar from '../components/PageToolbar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import StatusBadge from '../components/StatusBadge';
import { useList, createItem, updateItem, deleteItem } from '../hooks/useList';
import { usePermissions } from '../hooks/useAuth';
import api from '../services/api';

const emptyUser = { firstName: '', lastName: '', email: '', password: '', role: 'employee', department: '', phone: '', isActive: true };

export default function UsersPage() {
  const { items, pagination, loading, setPage, setSearch, refresh } = useList('/users');
  const { hasPermission } = usePermissions();
  const [roles, setRoles] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyUser);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/roles').then((r) => setRoles(r.data.data || []));
  }, []);

  const openCreate = () => { setForm(emptyUser); setModal('create'); };
  const openEdit = (user) => {
    setForm({ ...user, password: '' });
    setModal(user._id);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (modal === 'create') {
        if (!form.password) { toast.error('Password required'); setSaving(false); return; }
        await createItem('/users', payload);
        toast.success('User created');
      } else {
        await updateItem('/users', modal, payload);
        toast.success('User updated');
      }
      setModal(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteItem('/users', deleteId);
      toast.success('User deleted');
      setDeleteId(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const roleName = (id) => roles.find((r) => r.id === id)?.name || id;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'User Management' }]} />
      <PageToolbar title="User Management" onSearch={setSearch} onAdd={openCreate} addLabel="Add User" canAdd={hasPermission('users.create')} />
      <DataTable
        loading={loading}
        data={items}
        pagination={pagination}
        onPageChange={setPage}
        columns={[
          { key: 'name', label: 'Name', render: (r) => `${r.firstName} ${r.lastName}` },
          { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role', render: (r) => roleName(r.role) },
          { key: 'department', label: 'Department' },
          { key: 'isActive', label: 'Status', render: (r) => <StatusBadge status={r.isActive ? 'active' : 'cancelled'} /> },
          { key: 'actions', label: '', stopPropagation: true, render: (r) => (
            <RowActions
              onEdit={() => openEdit(r)}
              onDelete={() => setDeleteId(r._id)}
              canEdit={hasPermission('users.update')}
              canDelete={hasPermission('users.delete')}
            />
          )},
        ]}
      />
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Add User' : 'Edit User'}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">First Name</label><input className="input" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
            <div><label className="label">Last Name</label><input className="input" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
          </div>
          <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">{modal === 'create' ? 'Password' : 'New Password (leave blank to keep)'}</label><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div><label className="label">Department</label><input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
          </div>
          <div><label className="label">Phone</label><input className="input" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          {modal !== 'create' && (
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this user?" onCancel={() => setDeleteId(null)} onConfirm={confirmDelete} danger />
    </div>
  );
}

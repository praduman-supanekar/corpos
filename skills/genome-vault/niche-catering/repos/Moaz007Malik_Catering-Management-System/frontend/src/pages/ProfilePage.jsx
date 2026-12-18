import { useState, useEffect } from 'react';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', department: '', location: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    if (user) setForm({ firstName: user.firstName, lastName: user.lastName, phone: user.phone || '', department: user.department || '', location: user.location || '' });
    api.get('/auth/roles').then((r) => setRoles(r.data.data));
    api.get('/auth/my-permissions').then((r) => setPermissions(r.data.data.permissions));
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', form);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwForm);
      toast.success('Password changed');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    }
  };

  const roleName = roles.find((r) => r.id === user?.role)?.name || user?.role;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Profile' }]} />
      <h1 className="mb-6 text-2xl font-bold">Profile Settings</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4">
          <h2 className="font-semibold">Personal Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">First Name</label><input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
            <div><label className="label">Last Name</label><input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
          </div>
          <div><label className="label">Email</label><input className="input bg-slate-50" value={user?.email || ''} disabled /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className="label">Department</label><input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
        <div className="space-y-6">
          <form onSubmit={changePassword} className="card space-y-4">
            <h2 className="font-semibold">Change Password</h2>
            <div><label className="label">Current Password</label><input className="input" type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} /></div>
            <div><label className="label">New Password</label><input className="input" type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} /></div>
            <button type="submit" className="btn-primary">Change Password</button>
          </form>
          <div className="card">
            <h2 className="font-semibold">Role & Permissions</h2>
            <p className="mt-2 text-sm"><span className="font-medium">Role:</span> {roleName}</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {permissions.slice(0, 12).map((p) => (
                <span key={p} className="badge bg-slate-100 text-slate-600">{p}</span>
              ))}
              {permissions.length > 12 && <span className="badge bg-slate-100 text-slate-600">+{permissions.length - 12} more</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

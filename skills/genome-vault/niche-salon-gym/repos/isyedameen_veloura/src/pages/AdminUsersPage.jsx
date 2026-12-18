import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

// ── Reusable small components ──────────────────────────────────────────────────

function Spinner({ size = 'sm' }) {
  const s = size === 'sm' ? 'w-4 h-4 border-2' : 'w-5 h-5 border-2';
  return (
    <span className={`${s} border-on-primary/30 border-t-on-primary rounded-full animate-spin inline-block`} />
  );
}

function SectionError({ message, onRetry }) {
  return (
    <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
      <span className="material-symbols-outlined text-[18px]">error</span>
      <p className="font-body-sm text-[13px] flex-1">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-[12px] font-semibold underline shrink-0">
          Retry
        </button>
      )}
    </div>
  );
}

function RoleBadge({ role }) {
  const styles = {
    ADMIN:       'bg-purple-500/10 text-purple-700',
    SALON_OWNER: 'bg-blue-500/10 text-blue-700',
    CUSTOMER:    'bg-primary/10 text-primary',
  };
  const labels = {
    ADMIN:       'Admin',
    SALON_OWNER: 'Owner',
    CUSTOMER:    'Customer',
  };
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-[12px] font-semibold ${styles[role] ?? 'bg-surface-variant text-on-surface-variant'}`}>
      {labels[role] ?? role}
    </span>
  );
}

function StatusBadge({ isActive }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${isActive ? 'bg-emerald-500/10 text-emerald-700' : 'bg-error/10 text-error'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-error'}`} />
      {isActive ? 'Active' : 'Disabled'}
    </span>
  );
}

// ── Delete Confirmation Dialog ─────────────────────────────────────────────────

function ConfirmDelete({ user, onConfirm, onCancel, deleting, errorMsg }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface rounded-2xl shadow-2xl p-6">
        <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-error text-[24px]">person_remove</span>
        </div>
        <h2 className="font-headline-md text-on-surface font-semibold text-center mb-1">Delete User?</h2>
        <p className="text-[13px] text-on-surface-variant text-center mb-1">
          <span className="font-semibold text-on-surface">"{user.name || user.email}"</span> will be permanently deleted.
        </p>
        <p className="text-[12px] text-on-surface-variant/70 text-center mb-4">This action cannot be undone.</p>

        {errorMsg && (
          <div className="bg-error/10 text-error text-[12px] p-3 rounded-lg text-center mb-4">
            {errorMsg}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-on-surface-variant hover:bg-surface-variant border border-surface-variant transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-error text-white text-[13px] font-semibold hover:bg-error/90 transition-colors disabled:opacity-60"
          >
            {deleting && <Spinner />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── User Row ───────────────────────────────────────────────────────────────────

function UserRow({ user, onToggleStatus, onDelete, toggling, isLast }) {
  return (
    <div
      className={`grid grid-cols-12 items-center px-5 py-4 hover:bg-surface-container transition-colors ${
        !isLast ? 'border-b border-surface-variant' : ''
      }`}
    >
      {/* Avatar + name + email */}
      <div className="col-span-5 flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <span className="text-primary font-bold text-sm">
            {(user.name || user.email).charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-label-md text-on-surface font-semibold text-[14px] truncate">
            {user.name || <span className="text-on-surface-variant italic">No name</span>}
          </p>
          <p className="text-[12px] text-on-surface-variant truncate">{user.email}</p>
        </div>
      </div>

      {/* Role */}
      <div className="col-span-2">
        <RoleBadge role={user.role} />
      </div>

      {/* Status */}
      <div className="col-span-2">
        <StatusBadge isActive={user.isActive} />
      </div>

      {/* Activity counts */}
      <div className="col-span-2 text-[12px] text-on-surface-variant hidden md:block">
        {user._count?.bookings ?? 0} bookings
        {user._count?.salons > 0 && ` · ${user._count.salons} salon`}
      </div>

      {/* Actions */}
      <div className="col-span-1 flex justify-end items-center gap-1">
        {user.role !== 'ADMIN' && (
          <>
            <button
              onClick={() => onToggleStatus(user)}
              disabled={toggling === user.id}
              title={user.isActive ? 'Disable user' : 'Enable user'}
              className={`p-1.5 rounded-lg transition-colors ${
                user.isActive
                  ? 'text-on-surface-variant hover:text-amber-600 hover:bg-amber-500/10'
                  : 'text-on-surface-variant hover:text-emerald-600 hover:bg-emerald-500/10'
              } disabled:opacity-40`}
            >
              {toggling === user.id ? (
                <Spinner />
              ) : (
                <span className="material-symbols-outlined text-[18px]">
                  {user.isActive ? 'block' : 'check_circle'}
                </span>
              )}
            </button>
            <button
              onClick={() => onDelete(user)}
              title="Delete user"
              className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

const ROLES = ['ALL', 'CUSTOMER', 'SALON_OWNER', 'ADMIN'];
const ROLE_LABELS = { ALL: 'All Roles', CUSTOMER: 'Customers', SALON_OWNER: 'Owners', ADMIN: 'Admins' };

export default function AdminUsersPage() {
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  const [search, setSearch]       = useState('');
  const [roleFilter, setRole]     = useState('ALL');

  const [toggling, setToggling]   = useState(null); // userId being toggled
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]   = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const searchTimer = useRef(null);

  const fetchUsers = useCallback(async (searchVal, roleVal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (roleVal && roleVal !== 'ALL') params.set('role', roleVal);
      if (searchVal && searchVal.trim()) params.set('search', searchVal.trim());
      const res = await api.get(`/users?${params.toString()}`);
      setUsers(res.data.data.users);
    } catch (error) {
      console.error(error);
      setError('Failed to load users. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => { fetchUsers(search, roleFilter); }, []);  // eslint-disable-line

  // Debounced search
  const handleSearchChange = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      fetchUsers(val, roleFilter);
    }, 350);
  };

  const handleRoleChange = (role) => {
    setRole(role);
    fetchUsers(search, role);
  };

  const handleToggleStatus = async (user) => {
    setToggling(user.id);
    try {
      const res = await api.patch(`/users/${user.id}/status`, { isActive: !user.isActive });
      const updated = res.data.data.user;
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isActive: updated.isActive } : u)));
    } catch (error) {
      console.error(error);
      console.error(err);
    } finally {
      setToggling(null);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/users/${deleteTarget.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error(error);
      setDeleteError(err.response?.data?.message || 'Failed to delete user.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/admin" className="hover:text-primary transition-colors">
              Admin Dashboard
            </Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">Users</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            User Management
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {loading ? 'Loading…' : `${users.length} user${users.length !== 1 ? 's' : ''} found`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant/60">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2.5 bg-surface border border-outline hover:border-primary/40 rounded-xl text-[14px] outline-none transition-all focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        {/* Role filter pills */}
        <div className="flex gap-2 flex-wrap">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => handleRoleChange(r)}
              className={`px-3 py-2 rounded-xl text-[12px] font-semibold transition-all ${
                roleFilter === r
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              {ROLE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {error && <SectionError message={error} onRetry={() => fetchUsers(search, roleFilter)} />}

      {/* Table */}
      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-surface-variant rounded-2xl" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-surface-variant p-12 flex flex-col items-center text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">person_off</span>
          <h2 className="font-headline-md text-on-surface font-semibold mb-1">No users found</h2>
          <p className="font-body-md text-on-surface-variant">
            {search ? `No results for "${search}"` : 'No users match the selected filter.'}
          </p>
        </div>
      ) : (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 px-5 py-3 border-b border-surface-variant bg-surface-container/50">
            <span className="col-span-5 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">User</span>
            <span className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Role</span>
            <span className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Status</span>
            <span className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant hidden md:block">Activity</span>
            <span className="col-span-1" />
          </div>

          {users.map((user, idx) => (
            <UserRow
              key={user.id}
              user={user}
              toggling={toggling}
              isLast={idx === users.length - 1}
              onToggleStatus={handleToggleStatus}
              onDelete={(u) => { setDeleteError(null); setDeleteTarget(u); }}
            />
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDelete
          user={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
          errorMsg={deleteError}
        />
      )}
    </div>
  );
}

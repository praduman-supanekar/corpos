import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

// ── Small shared components ────────────────────────────────────────────────────

function Spinner() {
  return (
    <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin inline-block" />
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

// ── Delete Confirmation Dialog ─────────────────────────────────────────────────

function ConfirmDelete({ salon, onConfirm, onCancel, deleting, errorMsg }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface rounded-2xl shadow-2xl p-6">
        <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-error text-[24px]">storefront</span>
        </div>
        <h2 className="font-headline-md text-on-surface font-semibold text-center mb-1">Delete Salon?</h2>
        <p className="text-[13px] text-on-surface-variant text-center mb-1">
          <span className="font-semibold text-on-surface">"{salon.name}"</span> will be permanently deleted.
        </p>
        <p className="text-[12px] text-on-surface-variant/70 text-center mb-4">
          This will remove all associated services and staff from the database.
        </p>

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
            Delete Salon
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Salon Row ──────────────────────────────────────────────────────────────────

function SalonRow({ salon, onDelete, isLast }) {
  return (
    <div
      className={`grid grid-cols-12 items-center px-5 py-4 hover:bg-surface-container transition-colors ${
        !isLast ? 'border-b border-surface-variant' : ''
      }`}
    >
      {/* Salon name + location */}
      <div className="col-span-4 min-w-0">
        <p className="font-label-md text-on-surface font-semibold text-[14px] truncate">{salon.name}</p>
        <p className="text-[12px] text-on-surface-variant truncate">
          {[salon.city, salon.state].filter(Boolean).join(', ') || salon.address}
        </p>
      </div>

      {/* Owner */}
      <div className="col-span-3 min-w-0">
        <p className="text-[13px] text-on-surface font-medium truncate">
          {salon.owner?.name || <span className="italic text-on-surface-variant">Unknown</span>}
        </p>
        <p className="text-[11px] text-on-surface-variant truncate">{salon.owner?.email}</p>
      </div>

      {/* Stats */}
      <div className="col-span-3 flex flex-wrap gap-2">
        <span className="text-[12px] font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
          {salon._count?.services ?? 0} Services
        </span>
        <span className="text-[12px] font-semibold text-on-surface-variant bg-surface-variant px-2.5 py-1 rounded-full">
          {salon._count?.staff ?? 0} Staff
        </span>
        <span className="text-[12px] font-semibold text-on-surface-variant bg-surface-variant px-2.5 py-1 rounded-full">
          {salon._count?.reviews ?? 0} Reviews
        </span>
      </div>

      {/* Actions */}
      <div className="col-span-2 flex justify-end gap-1">
        <button
          onClick={() => onDelete(salon)}
          title="Delete salon"
          className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </button>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function AdminSalonsPage() {
  const [salons, setSalons]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  const [search, setSearch]       = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]   = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const searchTimer = useRef(null);

  const fetchSalons = useCallback(async (searchVal = '') => {
    setLoading(true);
    setError(null);
    try {
      // Use the public GET /salons endpoint — includes owner + counts
      const res = await api.get('/salons');
      let data = res.data.data.salons;

      // Client-side search by name or city (search param not yet supported server-side)
      if (searchVal.trim()) {
        const term = searchVal.trim().toLowerCase();
        data = data.filter(
          (s) =>
            s.name?.toLowerCase().includes(term) ||
            s.city?.toLowerCase().includes(term) ||
            s.owner?.name?.toLowerCase().includes(term) ||
            s.owner?.email?.toLowerCase().includes(term)
        );
      }

      setSalons(data);
    } catch (error) {
      console.error(error);
      setError('Failed to load salons. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSalons(); }, [fetchSalons]);

  const handleSearchChange = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      fetchSalons(val);
    }, 350);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/salons/${deleteTarget.id}`);
      setSalons((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error(error);
      setDeleteError(err.response?.data?.message || 'Failed to delete salon.');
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
            <span className="text-on-surface font-semibold">Salons</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Salon Management
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {loading ? 'Loading…' : `${salons.length} salon${salons.length !== 1 ? 's' : ''} registered`}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant/60">
          search
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search by salon name, city, or owner…"
          className="w-full pl-9 pr-4 py-2.5 bg-surface border border-outline hover:border-primary/40 rounded-xl text-[14px] outline-none transition-all focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      {error && <SectionError message={error} onRetry={() => fetchSalons(search)} />}

      {/* Table */}
      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-surface-variant rounded-2xl" />
          ))}
        </div>
      ) : salons.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-surface-variant p-12 flex flex-col items-center text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">storefront</span>
          <h2 className="font-headline-md text-on-surface font-semibold mb-1">No salons found</h2>
          <p className="font-body-md text-on-surface-variant">
            {search ? `No results for "${search}"` : 'No salons have been registered yet.'}
          </p>
        </div>
      ) : (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 px-5 py-3 border-b border-surface-variant bg-surface-container/50">
            <span className="col-span-4 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Salon</span>
            <span className="col-span-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Owner</span>
            <span className="col-span-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Overview</span>
            <span className="col-span-2" />
          </div>

          {salons.map((salon, idx) => (
            <SalonRow
              key={salon.id}
              salon={salon}
              isLast={idx === salons.length - 1}
              onDelete={(s) => { setDeleteError(null); setDeleteTarget(s); }}
            />
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDelete
          salon={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
          errorMsg={deleteError}
        />
      )}
    </div>
  );
}

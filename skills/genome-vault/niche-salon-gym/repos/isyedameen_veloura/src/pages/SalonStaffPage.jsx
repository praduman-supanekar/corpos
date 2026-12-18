import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

// ── Shared helpers ─────────────────────────────────────────────────────────────

function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <p className="text-error text-[12px] mt-1 flex items-center gap-1">
      <span className="material-symbols-outlined text-[13px]">error</span>{msg}
    </p>
  );
}

function SectionError({ message, onRetry }) {
  return (
    <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
      <span className="material-symbols-outlined text-[18px]">error</span>
      <p className="font-body-sm text-[13px] flex-1">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-[12px] font-semibold underline shrink-0">Retry</button>
      )}
    </div>
  );
}

function Spinner() {
  return <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin inline-block" />;
}

function Avatar({ name }) {
  const initials = name
    ? name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';
  return (
    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
      {initials}
    </div>
  );
}

// ── Staff Form Modal ───────────────────────────────────────────────────────────

function StaffFormModal({ salonId, services, staffMember, onClose, onSaved }) {
  const isEdit = !!staffMember;

  const [form, setForm] = useState({
    name:       staffMember?.name  ?? '',
    title:      staffMember?.title ?? '',
    bio:        staffMember?.bio   ?? '',
    serviceIds: staffMember?.services?.map((s) => s.id) ?? [],
  });
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);
  const [apiError, setApiError] = useState(null);

  const set = (field) => (e) =>
    setForm((p) => ({ ...p, [field]: e.target.value }));

  const toggleService = (id) => {
    setForm((p) => ({
      ...p,
      serviceIds: p.serviceIds.includes(id)
        ? p.serviceIds.filter((s) => s !== id)
        : [...p.serviceIds, id],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      e.name = 'Name must be at least 2 characters.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    setApiError(null);
    try {
      const payload = {
        name:       form.name.trim(),
        serviceIds: form.serviceIds,
        ...(form.title.trim() && { title: form.title.trim() }),
        ...(form.bio.trim()   && { bio:   form.bio.trim() }),
        ...(!isEdit           && { salonId }),
      };

      let saved;
      if (isEdit) {
        const res = await api.patch(`/staff/${staffMember.id}`, payload);
        saved = res.data.data.staff;
      } else {
        const res = await api.post('/staff', payload);
        saved = res.data.data.staff;
      }
      onSaved(saved, isEdit);
    } catch (error) {
      console.error(error);
      setApiError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-surface rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-variant">
          <h2 className="font-headline-md text-on-surface font-semibold">
            {isEdit ? 'Edit Staff Member' : 'Add Staff Member'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
            {apiError && <SectionError message={apiError} />}

            {/* Name */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Full Name <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="e.g. Jessica Martinez"
                className={`veloura-input ${errors.name ? 'border-error focus:border-error text-error' : ''}`}
              />
              <FieldError msg={errors.name} />
            </div>

            {/* Title */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Job Title <span className="text-[11px] text-on-surface-variant font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={set('title')}
                placeholder="e.g. Senior Stylist"
                className="veloura-input w-full px-4 py-2.5 text-[14px]"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Bio <span className="text-[11px] text-on-surface-variant font-normal">(optional)</span>
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={set('bio')}
                placeholder="A short bio visible to customers…"
                className="veloura-input w-full px-4 py-2.5 text-[14px] resize-none"
              />
            </div>

            {/* Service assignment */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Assigned Services <span className="text-[11px] text-on-surface-variant font-normal">(optional)</span>
              </label>
              {services.length === 0 ? (
                <div className="bg-surface-container rounded-xl p-4 text-center">
                  <p className="text-[13px] text-on-surface-variant">
                    No services in your salon yet.{' '}
                    <Link to="/dashboard/owner/services" className="text-primary hover:underline" onClick={onClose}>
                      Add services first →
                    </Link>
                  </p>
                </div>
              ) : (
                <div className="border border-outline rounded-xl overflow-hidden">
                  {services.map((svc, i) => (
                    <label
                      key={svc.id}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-surface-container transition-colors ${
                        i < services.length - 1 ? 'border-b border-surface-variant' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.serviceIds.includes(svc.id)}
                        onChange={() => toggleService(svc.id)}
                        className="w-4 h-4 accent-primary"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-on-surface">{svc.name}</p>
                        <p className="text-[11px] text-on-surface-variant">₹{svc.price} · {svc.duration} min</p>
                      </div>
                      {svc.category?.name && (
                        <span className="text-[11px] bg-surface-variant px-2 py-0.5 rounded-full text-on-surface-variant shrink-0">
                          {svc.category.name}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              )}
              {form.serviceIds.length > 0 && (
                <p className="text-[11px] text-primary mt-1.5">
                  {form.serviceIds.length} service{form.serviceIds.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 px-6 py-4 bg-surface-container/50 border-t border-surface-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[13px] font-semibold text-on-surface-variant hover:bg-surface-variant transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              {saving && <Spinner />}
              {isEdit ? 'Save Changes' : 'Add Staff Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Delete confirmation ────────────────────────────────────────────────────────

function ConfirmDelete({ name, onConfirm, onCancel, deleting }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface rounded-2xl shadow-2xl p-6">
        <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-error text-[24px]">delete</span>
        </div>
        <h2 className="font-headline-md text-on-surface font-semibold text-center mb-2">Remove Staff Member?</h2>
        <p className="text-[13px] text-on-surface-variant text-center mb-2">
          <span className="font-semibold text-on-surface">"{name}"</span> will be removed from your salon.
        </p>
        <p className="text-[12px] text-amber-600 text-center mb-6 bg-amber-500/10 rounded-lg px-3 py-2">
          Staff with active bookings cannot be deleted.
        </p>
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
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export default function SalonStaffPage() {
  const [salon,    setSalon]    = useState(null);
  const [staff,    setStaff]    = useState([]);
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const [showForm,     setShowForm]     = useState(false);
  const [editTarget,   setEditTarget]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);
  const [deleteError,  setDeleteError]  = useState(null);

  // ── Bootstrap ─────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const salonRes = await api.get('/salons/my-salon');
      const s = salonRes.data.data.salon;
      setSalon(s);

      if (s?.id) {
        const [staffRes, svcRes] = await Promise.all([
          api.get(`/staff/salon/${s.id}`),
          api.get(`/services/salon/${s.id}`),
        ]);
        setStaff(staffRes.data.data.staff);
        setServices(svcRes.data.data.services);
      }
    } catch (error) {
      console.error(error);
      setError('Failed to load staff data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSaved = (saved, isEdit) => {
    if (isEdit) {
      // Merge saved data; refetch to get full services array
      fetchAll();
    } else {
      fetchAll();
    }
    setShowForm(false);
    setEditTarget(null);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/staff/${deleteTarget.id}`);
      setStaff((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error(error);
      const msg = err.response?.data?.message || 'Failed to remove staff member.';
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/owner" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">Staff</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Staff
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {salon?.name ?? '…'} · {staff.length} member{staff.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowForm(true); }}
          disabled={!salon}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          Add Staff Member
        </button>
      </div>

      {/* Error */}
      {error && <SectionError message={error} onRetry={fetchAll} />}

      {/* Delete error */}
      {deleteError && (
        <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
          <span className="material-symbols-outlined text-[18px]">error</span>
          <p className="text-[13px] flex-1">{deleteError}</p>
          <button onClick={() => setDeleteError(null)} className="text-[12px] underline shrink-0">Dismiss</button>
        </div>
      )}

      {/* No salon guard */}
      {!loading && !salon && !error && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-10 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3 block">storefront</span>
          <p className="font-body-md text-on-surface-variant">
            You need to create your salon first.{' '}
            <Link to="/dashboard/setup" className="text-primary hover:underline">Set up your salon →</Link>
          </p>
        </div>
      )}

      {/* Skeleton */}
      {loading && (
        <div className="animate-pulse space-y-3">
          {[1,2,3].map((i) => <div key={i} className="h-24 bg-surface-variant rounded-2xl" />)}
        </div>
      )}

      {/* Staff grid */}
      {!loading && salon && (
        <>
          {staff.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-surface-variant p-12 flex flex-col items-center text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">people</span>
              <h2 className="font-headline-md text-on-surface font-semibold mb-1">No staff members yet</h2>
              <p className="font-body-md text-on-surface-variant mb-5">
                Add your team so customers can choose who serves them.
              </p>
              <button
                onClick={() => { setEditTarget(null); setShowForm(true); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary/90 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">person_add</span>
                Add First Staff Member
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-5 flex flex-col gap-4 hover:border-primary/30 transition-colors"
                >
                  {/* Card header */}
                  <div className="flex items-start gap-3">
                    <Avatar name={member.name} />
                    <div className="flex-1 min-w-0">
                      <p className="font-label-md text-on-surface font-semibold text-[14px] truncate">
                        {member.name}
                      </p>
                      {member.title ? (
                        <p className="text-[12px] text-on-surface-variant">{member.title}</p>
                      ) : (
                        <p className="text-[12px] text-on-surface-variant/40 italic">No title set</p>
                      )}
                    </div>
                    {/* Actions */}
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => { setEditTarget(member); setShowForm(true); }}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors"
                        title="Edit"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button
                        onClick={() => { setDeleteError(null); setDeleteTarget(member); }}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors"
                        title="Remove"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Bio */}
                  {member.bio && (
                    <p className="text-[12px] text-on-surface-variant/80 line-clamp-2">{member.bio}</p>
                  )}

                  {/* Assigned services */}
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant/50 mb-2">
                      Assigned Services ({member.services?.length ?? 0})
                    </p>
                    {member.services?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {member.services.map((svc) => (
                          <span
                            key={svc.id}
                            className="text-[11px] bg-primary/8 text-primary px-2 py-0.5 rounded-full font-medium border border-primary/15"
                          >
                            {svc.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[12px] text-on-surface-variant/50 italic">No services assigned</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Form modal */}
      {showForm && salon && (
        <StaffFormModal
          salonId={salon.id}
          services={services}
          staffMember={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSaved={handleSaved}
        />
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <ConfirmDelete
          name={deleteTarget.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
        />
      )}
    </div>
  );
}

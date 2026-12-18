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

// ── Service Form Modal ─────────────────────────────────────────────────────────

function ServiceFormModal({ salonId, categories, service, onClose, onSaved }) {
  const isEdit = !!service;

  const [form, setForm] = useState({
    name:        service?.name        ?? '',
    description: service?.description ?? '',
    price:       service?.price       ?? '',
    duration:    service?.duration    ?? '',
    categoryId:  service?.categoryId  ?? '',
  });
  const [errors, setErrors]   = useState({});
  const [saving, setSaving]   = useState(false);
  const [apiError, setApiError] = useState(null);

  const set = (field) => (e) =>
    setForm((p) => ({ ...p, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      e.name = 'Name must be at least 2 characters.';
    if (form.price === '' || isNaN(Number(form.price)) || Number(form.price) <= 0)
      e.price = 'Price must be a positive number.';
    if (form.duration === '' || isNaN(Number(form.duration)) || !Number.isInteger(Number(form.duration)) || Number(form.duration) <= 0)
      e.duration = 'Duration must be a whole number of minutes (e.g. 60).';
    if (!form.categoryId)
      e.categoryId = 'Please select a category.';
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
        name:        form.name.trim(),
        price:       Number(form.price),
        duration:    Number(form.duration),
        categoryId:  form.categoryId,
        ...(form.description.trim() && { description: form.description.trim() }),
        ...(!isEdit && { salonId }),
      };

      let saved;
      if (isEdit) {
        const res = await api.patch(`/services/${service.id}`, payload);
        saved = res.data.data.service;
      } else {
        const res = await api.post('/services', payload);
        saved = res.data.data.service;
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
            {isEdit ? 'Edit Service' : 'Add New Service'}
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
                Service Name <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="e.g. Balayage & Cut"
                className={`veloura-input ${errors.name ? 'border-error focus:border-error text-error' : ''}`}
              />
              <FieldError msg={errors.name} />
            </div>

            {/* Category */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Category <span className="text-error">*</span>
              </label>
              <select
                value={form.categoryId}
                onChange={set('categoryId')}
                className={`veloura-input ${errors.categoryId ? 'border-error focus:border-error text-error' : ''}`}
              >
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <FieldError msg={errors.categoryId} />
              {categories.length === 0 && (
                <p className="text-[11px] text-amber-600 mt-1">
                  No categories found in the database. An admin must create categories first.
                </p>
              )}
            </div>

            {/* Price + Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                  Price (₹) <span className="text-error">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={set('price')}
                  placeholder="e.g. 85.00"
                  className={`veloura-input ${errors.price ? 'border-error focus:border-error text-error' : ''}`}
                />
                <FieldError msg={errors.price} />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                  Duration (min) <span className="text-error">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.duration}
                  onChange={set('duration')}
                  placeholder="e.g. 60"
                  className={`veloura-input ${errors.duration ? 'border-error focus:border-error text-error' : ''}`}
                />
                <FieldError msg={errors.duration} />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Description <span className="text-[11px] text-on-surface-variant font-normal">(optional)</span>
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={set('description')}
                placeholder="Describe what this service includes…"
                className="veloura-input w-full px-4 py-2.5 text-[14px] resize-none"
              />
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
              {isEdit ? 'Save Changes' : 'Add Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Delete confirmation ────────────────────────────────────────────────────────

function ConfirmDelete({ label, onConfirm, onCancel, deleting }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface rounded-2xl shadow-2xl p-6">
        <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-error text-[24px]">delete</span>
        </div>
        <h2 className="font-headline-md text-on-surface font-semibold text-center mb-2">Delete Service?</h2>
        <p className="text-[13px] text-on-surface-variant text-center mb-6">
          <span className="font-semibold text-on-surface">"{label}"</span> will be permanently deleted.
          This cannot be undone.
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
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export default function SalonServicesPage() {
  const [salon, setSalon]           = useState(null);
  const [services, setServices]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const [showForm, setShowForm]         = useState(false);
  const [editTarget, setEditTarget]     = useState(null);   // service obj to edit
  const [deleteTarget, setDeleteTarget] = useState(null);   // service obj to delete
  const [deleting, setDeleting]         = useState(false);

  // ── Bootstrap ─────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [salonRes, catRes] = await Promise.all([
        api.get('/salons/my-salon'),
        api.get('/categories'),
      ]);
      const s = salonRes.data.data.salon;
      setSalon(s);
      setCategories(catRes.data.data.categories);

      if (s?.id) {
        const svcRes = await api.get(`/services/salon/${s.id}`);
        setServices(svcRes.data.data.services);
      }
    } catch (error) {
      console.error(error);
      setError('Failed to load services. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSaved = (saved, isEdit) => {
    if (isEdit) {
      setServices((prev) => prev.map((s) => s.id === saved.id ? { ...s, ...saved } : s));
    } else {
      // Refetch to get full data with category name
      fetchAll();
    }
    setShowForm(false);
    setEditTarget(null);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await api.delete(`/services/${deleteTarget.id}`);
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error(error);
      alert(err.response?.data?.message || 'Failed to delete service.');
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
            <span className="text-on-surface font-semibold">Services</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Services
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {salon?.name ?? '…'} · {services.length} service{services.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowForm(true); }}
          disabled={!salon}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Add Service
        </button>
      </div>

      {/* Error */}
      {error && <SectionError message={error} onRetry={fetchAll} />}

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
          {[1,2,3].map((i) => <div key={i} className="h-20 bg-surface-variant rounded-2xl" />)}
        </div>
      )}

      {/* Services list */}
      {!loading && salon && (
        <>
          {services.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-surface-variant p-12 flex flex-col items-center text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">content_cut</span>
              <h2 className="font-headline-md text-on-surface font-semibold mb-1">No services yet</h2>
              <p className="font-body-md text-on-surface-variant mb-5">
                Add your first service so customers can browse and book.
              </p>
              <button
                onClick={() => { setEditTarget(null); setShowForm(true); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary/90 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                Add First Service
              </button>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-12 px-5 py-3 border-b border-surface-variant bg-surface-container/50">
                <span className="col-span-5 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Service</span>
                <span className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Category</span>
                <span className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Price</span>
                <span className="col-span-2 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Duration</span>
                <span className="col-span-1" />
              </div>
              {/* Rows */}
              {services.map((svc, idx) => (
                <div
                  key={svc.id}
                  className={`grid grid-cols-12 items-center px-5 py-4 hover:bg-surface-container transition-colors ${
                    idx < services.length - 1 ? 'border-b border-surface-variant' : ''
                  }`}
                >
                  <div className="col-span-5">
                    <p className="font-label-md text-on-surface font-semibold text-[14px]">{svc.name}</p>
                    {svc.description && (
                      <p className="text-[12px] text-on-surface-variant/70 line-clamp-1 mt-0.5">{svc.description}</p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <span className="text-[12px] bg-surface-variant px-2 py-0.5 rounded-full text-on-surface-variant">
                      {svc.category?.name ?? '—'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="font-semibold text-primary text-[14px]">₹{svc.price}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[13px] text-on-surface-variant">{svc.duration} min</span>
                  </div>
                  <div className="col-span-1 flex justify-end gap-1">
                    <button
                      onClick={() => { setEditTarget(svc); setShowForm(true); }}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Edit"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      onClick={() => setDeleteTarget(svc)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors"
                      title="Delete"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Form modal */}
      {showForm && salon && (
        <ServiceFormModal
          salonId={salon.id}
          categories={categories}
          service={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSaved={handleSaved}
        />
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <ConfirmDelete
          label={deleteTarget.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
        />
      )}
    </div>
  );
}

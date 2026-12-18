import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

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

// ── Category Form Modal ────────────────────────────────────────────────────────

function CategoryFormModal({ category, onClose, onSaved }) {
  const isEdit = !!category;

  const [form, setForm] = useState({
    name:        category?.name        ?? '',
    description: category?.description ?? '',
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
        name: form.name.trim(),
        ...(form.description.trim() && { description: form.description.trim() }),
      };

      let saved;
      if (isEdit) {
        const res = await api.patch(`/categories/${category.id}`, payload);
        saved = res.data.data.category;
      } else {
        const res = await api.post('/categories', payload);
        saved = res.data.data.category;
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
            {isEdit ? 'Edit Category' : 'Add New Category'}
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
          <div className="px-6 py-5 space-y-4">
            {apiError && <SectionError message={apiError} />}

            {/* Name */}
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Category Name <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="e.g. Haircut & Styling"
                className={`veloura-input ${errors.name ? 'border-error focus:border-error text-error' : ''}`}
              />
              <FieldError msg={errors.name} />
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
                placeholder="Briefly describe this category…"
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
              {isEdit ? 'Save Changes' : 'Add Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Delete confirmation ────────────────────────────────────────────────────────

function ConfirmDelete({ label, onConfirm, onCancel, deleting, errorMsg }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface rounded-2xl shadow-2xl p-6">
        <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-error text-[24px]">delete</span>
        </div>
        <h2 className="font-headline-md text-on-surface font-semibold text-center mb-2">Delete Category?</h2>
        <p className="text-[13px] text-on-surface-variant text-center mb-4">
          <span className="font-semibold text-on-surface">"{label}"</span> will be permanently deleted.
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
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const [showForm, setShowForm]         = useState(false);
  const [editTarget, setEditTarget]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [deleteError, setDeleteError]   = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data.categories);
    } catch (error) {
      console.error(error);
      setError('Failed to load categories. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleSaved = (saved, isEdit) => {
    if (isEdit) {
      // Re-fetch to get correct _count if needed, or optimistically update. We'll refetch.
      fetchCategories();
    } else {
      fetchCategories();
    }
    setShowForm(false);
    setEditTarget(null);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/categories/${deleteTarget.id}`);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error(error);
      setDeleteError(err.response?.data?.message || 'Failed to delete category.');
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
            <Link to="/dashboard/admin" className="hover:text-primary transition-colors">Admin Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">Categories</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Category Management
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {categories.length} global categor{categories.length === 1 ? 'y' : 'ies'} for all salons
          </p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Add Category
        </button>
      </div>

      {error && <SectionError message={error} onRetry={fetchCategories} />}

      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1,2,3].map((i) => <div key={i} className="h-20 bg-surface-variant rounded-2xl" />)}
        </div>
      ) : (
        <>
          {categories.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-surface-variant p-12 flex flex-col items-center text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">category</span>
              <h2 className="font-headline-md text-on-surface font-semibold mb-1">No categories yet</h2>
              <p className="font-body-md text-on-surface-variant mb-5">
                Add global categories (like Hair, Makeup) so salon owners can create services.
              </p>
              <button
                onClick={() => { setEditTarget(null); setShowForm(true); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary/90 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                Create Category
              </button>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
              <div className="grid grid-cols-12 px-5 py-3 border-b border-surface-variant bg-surface-container/50">
                <span className="col-span-8 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Category Info</span>
                <span className="col-span-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Linked Services</span>
                <span className="col-span-1" />
              </div>
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className={`grid grid-cols-12 items-center px-5 py-4 hover:bg-surface-container transition-colors ${
                    idx < categories.length - 1 ? 'border-b border-surface-variant' : ''
                  }`}
                >
                  <div className="col-span-8">
                    <p className="font-label-md text-on-surface font-semibold text-[14px]">{cat.name}</p>
                    {cat.description && (
                      <p className="text-[12px] text-on-surface-variant/70 line-clamp-1 mt-0.5">{cat.description}</p>
                    )}
                  </div>
                  <div className="col-span-3">
                    <span className="text-[13px] font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {cat._count?.services ?? 0} Services
                    </span>
                  </div>
                  <div className="col-span-1 flex justify-end gap-1">
                    <button
                      onClick={() => { setEditTarget(cat); setShowForm(true); }}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Edit"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      onClick={() => { setDeleteError(null); setDeleteTarget(cat); }}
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

      {showForm && (
        <CategoryFormModal
          category={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <ConfirmDelete
          label={deleteTarget.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
          errorMsg={deleteError}
        />
      )}
    </div>
  );
}

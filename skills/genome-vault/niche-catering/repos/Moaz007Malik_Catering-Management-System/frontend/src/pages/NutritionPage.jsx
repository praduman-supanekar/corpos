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
import { usePermissions } from '../hooks/useAuth';

const emptyIngredient = { name: '', category: 'general', unit: 'g', nutritionPer100g: { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0 }, allergens: [] };
const emptyRecipe = { name: '', description: '', servings: 1, ingredients: [], instructions: [''], prepTime: 0, cookTime: 0, dietaryLabels: [] };

export default function NutritionPage() {
  const [tab, setTab] = useState('ingredients');
  const { items: ingredients, pagination: ingPag, loading: ingLoading, setPage: setIngPage, setSearch: setIngSearch, refresh: refreshIng } = useList('/ingredients');
  const { items: recipes, pagination: recPag, loading: recLoading, setPage: setRecPage, setSearch: setRecSearch, refresh: refreshRec } = useList('/recipes');
  const { hasPermission } = usePermissions();
  const [standards, setStandards] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyIngredient);
  const [deleteId, setDeleteId] = useState(null);
  const [analyzeItems, setAnalyzeItems] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadStandards = () => api.get('/nutrition/standards').then((r) => setStandards(r.data.data));

  useEffect(() => { loadStandards(); }, []);

  const openCreate = () => {
    setForm(tab === 'ingredients' ? emptyIngredient : emptyRecipe);
    setModal('create');
  };

  const openEdit = (item) => {
    setForm({ ...item });
    setModal(item._id);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const endpoint = tab === 'ingredients' ? '/ingredients' : '/recipes';
    try {
      if (modal === 'create') await createItem(endpoint, form);
      else await updateItem(endpoint, modal, form);
      toast.success('Saved');
      setModal(null);
      tab === 'ingredients' ? refreshIng() : refreshRec();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const runAnalysis = async () => {
    try {
      const { data } = await api.post('/nutrition/analyze', { items: analyzeItems });
      setAnalysis(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Nutritics System' }]} />
      <div className="mb-4 flex flex-wrap gap-2">
        {['ingredients', 'recipes', 'standards', 'analyze'].map((t) => (
          <button key={t} type="button" onClick={() => { setTab(t); if (t === 'standards') loadStandards(); }} className={`btn capitalize ${tab === t ? 'btn-primary' : 'btn-secondary'}`}>{t}</button>
        ))}
        {(tab === 'ingredients' || tab === 'recipes') && hasPermission(tab === 'ingredients' ? 'ingredients.manage' : 'recipes.manage') && (
          <button type="button" className="btn-primary ml-auto" onClick={openCreate}>Add {tab === 'ingredients' ? 'Ingredient' : 'Recipe'}</button>
        )}
      </div>
      {tab === 'ingredients' && (
        <DataTable loading={ingLoading} data={ingredients} pagination={ingPag} onPageChange={setIngPage} columns={[
          { key: 'name', label: 'Name' },
          { key: 'category', label: 'Category' },
          { key: 'calories', label: 'Cal/100g', render: (r) => r.nutritionPer100g?.calories ?? '—' },
          { key: 'protein', label: 'Protein', render: (r) => r.nutritionPer100g?.protein ? `${r.nutritionPer100g.protein}g` : '—' },
          { key: 'actions', label: '', stopPropagation: true, render: (r) => (
            <RowActions onEdit={() => openEdit(r)} onDelete={() => setDeleteId(r._id)} canEdit={hasPermission('ingredients.manage')} canDelete={hasPermission('ingredients.manage')} />
          )},
        ]} />
      )}
      {tab === 'recipes' && (
        <DataTable loading={recLoading} data={recipes} pagination={recPag} onPageChange={setRecPage} columns={[
          { key: 'name', label: 'Recipe' },
          { key: 'servings', label: 'Servings' },
          { key: 'calories', label: 'Calories', render: (r) => r.nutrition?.calories ?? '—' },
          { key: 'protein', label: 'Protein', render: (r) => r.nutrition?.protein ? `${r.nutrition.protein}g` : '—' },
          { key: 'actions', label: '', stopPropagation: true, render: (r) => (
            <RowActions onEdit={() => openEdit(r)} onDelete={() => setDeleteId(r._id)} canEdit={hasPermission('recipes.manage')} canDelete={hasPermission('recipes.manage')} />
          )},
        ]} />
      )}
      {tab === 'standards' && standards && (
        <div className="card">
          <h2 className="mb-4 font-semibold">Daily Nutritional Values</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(standards.dailyValues || {}).map(([key, val]) => (
              <div key={key} className="rounded-lg bg-slate-50 p-3">
                <p className="text-sm capitalize text-slate-500">{key}</p>
                <p className="text-lg font-bold">{val.value} {val.unit}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 'analyze' && (
        <div className="card space-y-4">
          <p className="text-sm text-slate-600">Select menu items from active menus to analyze nutrition.</p>
          <button type="button" className="btn-secondary" onClick={async () => {
            const { data } = await api.get('/menus?status=active');
            setAnalyzeItems((data.data || []).flatMap((m) => m.items || []).slice(0, 5));
          }}>Load Sample Items</button>
          <button type="button" className="btn-primary" onClick={runAnalysis} disabled={!analyzeItems.length}>Analyze</button>
          {analysis && (
            <div className="space-y-2">
              {analysis.map((item, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm">{item.nutrition?.calories} cal — DV {item.dailyValuePercent?.calories}%</p>
                  {item.warnings?.length > 0 && <p className="text-xs text-amber-600">{item.warnings.join(', ')}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? `Add ${tab}` : `Edit ${tab}`} size="lg">
        <form onSubmit={save} className="space-y-4">
          <div><label className="label">Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          {tab === 'ingredients' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                {['calories', 'protein', 'carbohydrates', 'fat', 'fiber', 'sodium', 'sugar'].map((n) => (
                  <div key={n}><label className="label capitalize">{n}</label>
                    <input className="input" type="number" value={form.nutritionPer100g?.[n] || 0} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, [n]: Number(e.target.value) } })} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div><label className="label">Description</label><textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div><label className="label">Servings</label><input className="input" type="number" value={form.servings} onChange={(e) => setForm({ ...form, servings: Number(e.target.value) })} /></div>
                <div><label className="label">Prep (min)</label><input className="input" type="number" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: Number(e.target.value) })} /></div>
                <div><label className="label">Cook (min)</label><input className="input" type="number" value={form.cookTime} onChange={(e) => setForm({ ...form, cookTime: Number(e.target.value) })} /></div>
              </div>
            </>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this item?" onCancel={() => setDeleteId(null)} onConfirm={async () => {
        await deleteItem(tab === 'ingredients' ? '/ingredients' : '/recipes', deleteId);
        setDeleteId(null);
        tab === 'ingredients' ? refreshIng() : refreshRec();
        toast.success('Deleted');
      }} danger />
    </div>
  );
}

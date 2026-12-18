import { useState, useEffect } from 'react';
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
import { usePermissions } from '../hooks/useAuth';

export default function SurveysPage() {
  const { items, pagination, loading, setPage, setSearch, refresh } = useList('/surveys');
  const { hasPermission } = usePermissions();
  const [templates, setTemplates] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [responses, setResponses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [respondModal, setRespondModal] = useState(null);
  const [templateId, setTemplateId] = useState('');
  const [surveyTitle, setSurveyTitle] = useState('');
  const [answers, setAnswers] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    api.get('/surveys/templates').then((r) => setTemplates(r.data.data?.templates || []));
  }, []);

  const createFromTemplate = async () => {
    try {
      await api.post(`/surveys/from-template/${templateId}`, { title: surveyTitle || undefined, status: 'active' });
      toast.success('Survey created');
      setCreateModal(false);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const viewAnalytics = async (survey) => {
    setSelected(survey);
    const [a, r] = await Promise.all([
      api.get(`/surveys/${survey._id}/analytics`),
      api.get(`/surveys/${survey._id}/responses`),
    ]);
    setAnalytics(a.data.data);
    setResponses(r.data.data || []);
  };

  const submitResponse = async (e) => {
    e.preventDefault();
    try {
      const answerList = Object.entries(answers).map(([questionId, value]) => ({ questionId, value }));
      await api.post(`/surveys/${respondModal._id}/respond`, { answers: answerList });
      toast.success('Response submitted');
      setRespondModal(null);
      setAnswers({});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const updateStatus = async (id, status) => {
    await updateItem('/surveys', id, { status });
    toast.success('Survey updated');
    refresh();
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Survey Management' }]} />
      <PageToolbar title="Survey Management" onSearch={setSearch} onAdd={() => setCreateModal(true)} addLabel="Create from Template" canAdd={hasPermission('survey.manage')} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {templates.map((t) => (
          <div key={t.id} className="card">
            <p className="font-medium">{t.name}</p>
            <p className="mt-1 text-sm text-slate-500">{t.description}</p>
            <p className="mt-2 text-xs text-slate-400">{t.questions?.length} questions</p>
          </div>
        ))}
      </div>
      <DataTable loading={loading} data={items} pagination={pagination} onPageChange={setPage} columns={[
        { key: 'title', label: 'Survey' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { key: 'questions', label: 'Questions', render: (r) => r.questions?.length ?? 0 },
        { key: 'actions', label: '', stopPropagation: true, render: (r) => (
          <div className="flex flex-wrap gap-2 text-xs">
            <button type="button" className="text-primary hover:underline" onClick={() => viewAnalytics(r)}>Analytics</button>
            {hasPermission('survey.respond') && r.status === 'active' && (
              <button type="button" className="text-primary hover:underline" onClick={() => setRespondModal(r)}>Respond</button>
            )}
            {hasPermission('survey.manage') && (
              <>
                {r.status === 'draft' && <button type="button" className="text-primary hover:underline" onClick={() => updateStatus(r._id, 'active')}>Activate</button>}
                {r.status === 'active' && <button type="button" className="text-primary hover:underline" onClick={() => updateStatus(r._id, 'closed')}>Close</button>}
                <button type="button" className="text-red-600 hover:underline" onClick={() => setDeleteId(r._id)}>Delete</button>
              </>
            )}
          </div>
        )},
      ]} />
      {analytics && selected && (
        <div className="card mt-6">
          <h2 className="mb-4 font-semibold">{selected.title} — Analytics ({analytics.totalResponses} responses)</h2>
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            {Object.entries(analytics.questions || {}).map(([qId, data]) => (
              <div key={qId} className="rounded-lg border p-4">
                <p className="text-sm font-medium capitalize">{data.type?.replace(/_/g, ' ')}</p>
                {data.average && <p className="text-2xl font-bold text-primary">{data.average}</p>}
                {data.distribution && typeof data.distribution === 'object' && !Array.isArray(data.distribution) && (
                  Object.entries(data.distribution).map(([k, v]) => <div key={k} className="flex justify-between text-sm"><span>{k}</span><span>{v}</span></div>)
                )}
              </div>
            ))}
          </div>
          {responses.length > 0 && (
            <DataTable data={responses} columns={[
              { key: 'user', label: 'User', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : 'Anonymous' },
              { key: 'submittedAt', label: 'Submitted', render: (r) => new Date(r.submittedAt).toLocaleString() },
            ]} />
          )}
        </div>
      )}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Survey from Template">
        <div className="space-y-4">
          <div><label className="label">Template</label>
            <select className="input" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
              <option value="">Select template</option>
              {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div><label className="label">Title (optional)</label><input className="input" value={surveyTitle} onChange={(e) => setSurveyTitle(e.target.value)} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setCreateModal(false)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={createFromTemplate} disabled={!templateId}>Create</button>
          </div>
        </div>
      </Modal>
      <Modal open={!!respondModal} onClose={() => setRespondModal(null)} title={respondModal?.title} size="lg">
        <form onSubmit={submitResponse} className="space-y-4">
          {respondModal?.questions?.map((q) => (
            <div key={q.id}>
              <label className="label">{q.text} {q.required && '*'}</label>
              {q.type === 'text' && <textarea className="input" required={q.required} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />}
              {q.type === 'rating' && (
                <input className="input" type="number" min={q.scale?.min || 1} max={q.scale?.max || 5} required={q.required} onChange={(e) => setAnswers({ ...answers, [q.id]: Number(e.target.value) })} />
              )}
              {q.type === 'nps' && (
                <input className="input" type="number" min={0} max={10} required={q.required} onChange={(e) => setAnswers({ ...answers, [q.id]: Number(e.target.value) })} />
              )}
              {q.type === 'single_choice' && (
                <select className="input" required={q.required} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}>
                  <option value="">Select</option>
                  {q.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              )}
              {q.type === 'emoji_feedback' && (
                <div className="flex gap-2">
                  {q.options?.map((o) => (
                    <button key={o} type="button" className={`text-2xl ${answers[q.id] === o ? 'ring-2 ring-primary rounded' : ''}`} onClick={() => setAnswers({ ...answers, [q.id]: o })}>{o}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setRespondModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary">Submit</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this survey?" onCancel={() => setDeleteId(null)} onConfirm={async () => { await deleteItem('/surveys', deleteId); setDeleteId(null); refresh(); toast.success('Deleted'); }} danger />
    </div>
  );
}

import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import DataTable from '../components/DataTable';
import { useList } from '../hooks/useList';

export default function AuditLogsPage() {
  const [tab, setTab] = useState('audit');
  const audit = useList('/audit-logs');
  const activity = useList('/activity-logs');

  const active = tab === 'audit' ? audit : activity;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Audit Logs' }]} />
      <h1 className="mb-4 text-2xl font-bold">Audit & Activity Logs</h1>
      <div className="mb-4 flex gap-2">
        <button type="button" className={`btn ${tab === 'audit' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('audit')}>Audit Logs</button>
        <button type="button" className={`btn ${tab === 'activity' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('activity')}>Activity Logs</button>
      </div>
      {tab === 'audit' ? (
        <DataTable loading={active.loading} data={active.items} pagination={active.pagination} onPageChange={active.setPage} columns={[
          { key: 'user', label: 'User', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : 'System' },
          { key: 'action', label: 'Action' },
          { key: 'resource', label: 'Resource' },
          { key: 'resourceId', label: 'Resource ID' },
          { key: 'createdAt', label: 'Time', render: (r) => new Date(r.createdAt).toLocaleString() },
        ]} />
      ) : (
        <DataTable loading={active.loading} data={active.items} pagination={active.pagination} onPageChange={active.setPage} columns={[
          { key: 'user', label: 'User', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : '—' },
          { key: 'module', label: 'Module' },
          { key: 'action', label: 'Action' },
          { key: 'description', label: 'Description' },
          { key: 'createdAt', label: 'Time', render: (r) => new Date(r.createdAt).toLocaleString() },
        ]} />
      )}
    </div>
  );
}

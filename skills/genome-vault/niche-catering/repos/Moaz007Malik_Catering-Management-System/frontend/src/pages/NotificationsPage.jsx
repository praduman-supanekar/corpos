import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../services/api';
import { fetchNotifications, markRead } from '../store/notificationSlice';
import DataTable from '../components/DataTable';
import Breadcrumbs from '../components/Breadcrumbs';
import { usePolling } from '../hooks/usePolling';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((s) => s.notifications);

  const load = () => dispatch(fetchNotifications());

  useEffect(() => { load(); }, [dispatch]);
  usePolling(load, 15000);

  const handleRead = (id) => dispatch(markRead(id));

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      load();
      toast.success('All marked as read');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      load();
      toast.success('Deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Notifications' }]} />
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notification Center</h1>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && <span className="badge bg-red-100 text-red-700">{unreadCount} unread</span>}
          {unreadCount > 0 && <button type="button" className="btn-secondary text-sm" onClick={markAllRead}>Mark all read</button>}
        </div>
      </div>
      <p className="mb-4 text-sm text-slate-500">Auto-refreshes every 15 seconds</p>
      <DataTable data={items} columns={[
        { key: 'title', label: 'Title', render: (r) => <span className={!r.isRead ? 'font-semibold' : ''}>{r.title}</span> },
        { key: 'message', label: 'Message' },
        { key: 'type', label: 'Type', render: (r) => <span className="badge bg-slate-100 capitalize">{r.type}</span> },
        { key: 'channel', label: 'Channel', render: (r) => <span className="capitalize">{r.channel?.replace(/_/g, ' ')}</span> },
        { key: 'createdAt', label: 'Date', render: (r) => new Date(r.createdAt).toLocaleString() },
        { key: 'actions', label: '', stopPropagation: true, render: (r) => (
          <div className="flex gap-2 text-xs">
            {!r.isRead && <button type="button" className="text-primary hover:underline" onClick={() => handleRead(r._id)}>Mark read</button>}
            <button type="button" className="text-red-600 hover:underline" onClick={() => handleDelete(r._id)}>Delete</button>
          </div>
        )},
      ]} emptyMessage="No notifications" />
    </div>
  );
}

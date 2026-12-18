import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageToolbar from '../components/PageToolbar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import RowActions from '../components/RowActions';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { useList, createItem, updateItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';
import { usePolling } from '../hooks/usePolling';

const emptyOrder = { items: [{ name: '', quantity: 1, price: 0 }], orderType: 'delivery', deliveryAddress: '', location: 'main_cafeteria', notes: '' };

export default function DeliveryPage() {
  const { id: trackingId } = useParams();
  const { items, pagination, loading, setPage, setSearch, refresh } = useList('/orders');
  const { items: drivers, refresh: refreshDrivers } = useList('/drivers');
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [dashboard, setDashboard] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [detail, setDetail] = useState(null);
  const [orderModal, setOrderModal] = useState(false);
  const [driverModal, setDriverModal] = useState(false);
  const [assignModal, setAssignModal] = useState(null);
  const [statusModal, setStatusModal] = useState(null);
  const [orderForm, setOrderForm] = useState(emptyOrder);
  const [driverForm, setDriverForm] = useState({ userId: '', vehicleType: 'car', vehicleNumber: '', phone: '' });
  const [newStatus, setNewStatus] = useState('confirmed');
  const [selectedDriver, setSelectedDriver] = useState('');
  const [users, setUsers] = useState([]);
  const [saving, setSaving] = useState(false);

  const statuses = definitions?.systemSettings?.orderStatuses || [];

  const load = () => {
    api.get('/orders/dashboard').then((r) => setDashboard(r.data.data));
    if (trackingId) api.get(`/orders/${trackingId}/tracking`).then((r) => setTracking(r.data.data));
  };

  useEffect(() => { load(); api.get('/users?limit=100').then((r) => setUsers(r.data.data || [])); }, [trackingId]);
  usePolling(() => { load(); refresh(); }, 5000, [trackingId]);

  const placeOrder = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createItem('/orders', orderForm);
      toast.success('Order placed');
      setOrderModal(false);
      refresh();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async () => {
    try {
      await api.patch(`/orders/${statusModal}/status`, { status: newStatus });
      toast.success('Status updated');
      setStatusModal(null);
      refresh();
      if (detail?._id === statusModal) setDetail(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const assignDriver = async () => {
    try {
      await api.patch(`/orders/${assignModal}/assign-driver`, { driverId: selectedDriver });
      toast.success('Driver assigned');
      setAssignModal(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const cancelOrder = async (id) => {
    try {
      await api.patch(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const saveDriver = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createItem('/drivers', driverForm);
      toast.success('Driver added');
      setDriverModal(false);
      refreshDrivers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Smart Food Delivery' }]} />
      <PageToolbar title="Delivery Dashboard" onSearch={setSearch} onAdd={() => setOrderModal(true)} addLabel="Place Order" canAdd={hasPermission('orders.create')}>
        {hasPermission('drivers.manage') && <button type="button" className="btn-secondary" onClick={() => setDriverModal(true)}>Add Driver</button>}
      </PageToolbar>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Pending" value={dashboard?.pending ?? 0} icon={Clock} color="warning" />
        <StatCard title="In Transit" value={dashboard?.inTransit ?? 0} icon={Truck} color="primary" />
        <StatCard title="Delivered Today" value={dashboard?.deliveredToday ?? 0} icon={CheckCircle} color="accent" />
        <StatCard title="Cancelled Today" value={dashboard?.cancelledToday ?? 0} icon={Package} color="danger" />
      </div>
      {(tracking || trackingId) && tracking && (
        <div className="card mb-6">
          <h2 className="mb-3 font-semibold">Live Tracking: {tracking.orderNumber}</h2>
          <StatusBadge status={tracking.status} />
          <p className="mt-2 text-xs text-slate-500">Auto-refreshes every 5 seconds</p>
          <div className="mt-4 space-y-2">
            {tracking.statusHistory?.map((s, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <StatusBadge status={s.status} />
                <span className="text-slate-500">{new Date(s.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <DataTable loading={loading} data={items} pagination={pagination} onPageChange={setPage} columns={[
        { key: 'orderNumber', label: 'Order #' },
        { key: 'user', label: 'Customer', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : '—' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { key: 'orderType', label: 'Type', render: (r) => <span className="capitalize">{r.orderType}</span> },
        { key: 'totalAmount', label: 'Total', render: (r) => `$${r.totalAmount?.toFixed(2)}` },
        { key: 'actions', label: '', stopPropagation: true, render: (r) => (
          <div className="flex flex-wrap gap-1">
            <Link to={`/delivery/track/${r._id}`} className="text-xs text-primary hover:underline">Track</Link>
            {hasPermission('orders.manage') && (
              <>
                <button type="button" className="text-xs text-primary hover:underline" onClick={() => { setStatusModal(r._id); setNewStatus(r.status); }}>Status</button>
                <button type="button" className="text-xs text-primary hover:underline" onClick={() => { setAssignModal(r._id); setSelectedDriver(r.driverId?._id || ''); }}>Assign</button>
                {r.status !== 'cancelled' && r.status !== 'delivered' && (
                  <button type="button" className="text-xs text-red-600 hover:underline" onClick={() => cancelOrder(r._id)}>Cancel</button>
                )}
              </>
            )}
          </div>
        )},
      ]} />
      <Modal open={orderModal} onClose={() => setOrderModal(false)} title="Place Order">
        <form onSubmit={placeOrder} className="space-y-4">
          <div><label className="label">Item Name</label><input className="input" required value={orderForm.items[0].name} onChange={(e) => setOrderForm({ ...orderForm, items: [{ ...orderForm.items[0], name: e.target.value }] })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Quantity</label><input className="input" type="number" min={1} value={orderForm.items[0].quantity} onChange={(e) => setOrderForm({ ...orderForm, items: [{ ...orderForm.items[0], quantity: Number(e.target.value) }] })} /></div>
            <div><label className="label">Price ($)</label><input className="input" type="number" step="0.01" value={orderForm.items[0].price} onChange={(e) => setOrderForm({ ...orderForm, items: [{ ...orderForm.items[0], price: Number(e.target.value) }] })} /></div>
          </div>
          <div><label className="label">Order Type</label>
            <select className="input" value={orderForm.orderType} onChange={(e) => setOrderForm({ ...orderForm, orderType: e.target.value })}>
              <option value="delivery">Delivery</option>
              <option value="pickup">Pickup</option>
            </select>
          </div>
          {orderForm.orderType === 'delivery' && (
            <div><label className="label">Delivery Address</label><input className="input" value={orderForm.deliveryAddress} onChange={(e) => setOrderForm({ ...orderForm, deliveryAddress: e.target.value })} /></div>
          )}
          <div><label className="label">Notes</label><textarea className="input" rows={2} value={orderForm.notes} onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setOrderModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Place Order</button>
          </div>
        </form>
      </Modal>
      <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title="Update Order Status">
        <div className="space-y-4">
          <select className="input" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
            {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setStatusModal(null)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={updateStatus}>Update</button>
          </div>
        </div>
      </Modal>
      <Modal open={!!assignModal} onClose={() => setAssignModal(null)} title="Assign Driver">
        <div className="space-y-4">
          <select className="input" value={selectedDriver} onChange={(e) => setSelectedDriver(e.target.value)}>
            <option value="">Select driver</option>
            {drivers.map((d) => <option key={d._id} value={d._id}>{d.userId?.firstName} {d.userId?.lastName} — {d.vehicleNumber}</option>)}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setAssignModal(null)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={assignDriver}>Assign</button>
          </div>
        </div>
      </Modal>
      <Modal open={driverModal} onClose={() => setDriverModal(false)} title="Add Driver">
        <form onSubmit={saveDriver} className="space-y-4">
          <div><label className="label">User</label>
            <select className="input" required value={driverForm.userId} onChange={(e) => setDriverForm({ ...driverForm, userId: e.target.value })}>
              <option value="">Select user</option>
              {users.map((u) => <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Vehicle Type</label><input className="input" value={driverForm.vehicleType} onChange={(e) => setDriverForm({ ...driverForm, vehicleType: e.target.value })} /></div>
            <div><label className="label">Vehicle Number</label><input className="input" value={driverForm.vehicleNumber} onChange={(e) => setDriverForm({ ...driverForm, vehicleNumber: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setDriverModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

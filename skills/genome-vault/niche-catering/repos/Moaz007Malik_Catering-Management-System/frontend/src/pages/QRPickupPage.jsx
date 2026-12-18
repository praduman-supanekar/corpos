import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageToolbar from '../components/PageToolbar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useList, createItem, deleteItem } from '../hooks/useList';
import { usePermissions, useConfig } from '../hooks/useAuth';
import QRCode from 'qrcode';

const emptyQR = { location: 'main_cafeteria', title: 'Daily Menu', language: 'en' };
const emptyOrder = { items: [{ name: '', quantity: 1, price: 0 }], location: 'main_cafeteria', pickupTime: '' };

export default function QRPickupPage() {
  const { items: qrMenus, pagination, loading, setPage, refresh } = useList('/qr/menus');
  const { items: history, pagination: histPag, setPage: setHistPage, refresh: refreshHistory } = useList('/qr/pickup-history');
  const { hasPermission } = usePermissions();
  const { definitions } = useConfig();
  const [qrModal, setQrModal] = useState(false);
  const [orderModal, setOrderModal] = useState(false);
  const [qrForm, setQrForm] = useState(emptyQR);
  const [orderForm, setOrderForm] = useState(emptyOrder);
  const [qrImages, setQrImages] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [menus, setMenus] = useState([]);
  const [saving, setSaving] = useState(false);

  const locations = definitions?.systemSettings?.locations || [];

  useEffect(() => {
    api.get('/menus?status=active').then((r) => setMenus(r.data.data || []));
  }, []);

  useEffect(() => {
    qrMenus.forEach(async (qr) => {
      if (!qrImages[qr.code]) {
        const url = await QRCode.toDataURL(`${window.location.origin}/qr-menu?code=${qr.code}`, { width: 128 });
        setQrImages((prev) => ({ ...prev, [qr.code]: url }));
      }
    });
  }, [qrMenus]);

  const generateQR = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createItem('/qr/menus', qrForm);
      toast.success('QR menu generated');
      setQrModal(false);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/qr/pickup-order', {
        ...orderForm,
        pickupTime: orderForm.pickupTime ? new Date(orderForm.pickupTime).toISOString() : undefined,
      });
      toast.success('Pickup order placed');
      setOrderModal(false);
      refreshHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'QR Pickup Ordering' }]} />
      <PageToolbar title="QR Pickup Ordering" onAdd={() => setQrModal(true)} addLabel="Generate QR" canAdd={hasPermission('qr_menu.manage')}>
        {hasPermission('qr_pickup.read') && <button type="button" className="btn-secondary" onClick={() => setOrderModal(true)}>Place Pickup Order</button>}
      </PageToolbar>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {qrMenus.map((qr) => (
          <div key={qr._id} className="card flex items-center gap-4">
            {qrImages[qr.code] ? <img src={qrImages[qr.code]} alt={`QR ${qr.code}`} className="h-24 w-24" /> : <div className="h-24 w-24 animate-pulse bg-slate-100" />}
            <div className="flex-1">
              <p className="font-medium">{qr.title}</p>
              <p className="font-mono text-sm text-primary">{qr.code}</p>
              <p className="text-xs text-slate-500">{qr.scanCount} scans</p>
              {hasPermission('qr_menu.manage') && (
                <button type="button" className="mt-1 text-xs text-red-600 hover:underline" onClick={() => setDeleteId(qr._id)}>Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
      <h2 className="mb-4 text-lg font-semibold">Pickup Order History</h2>
      <DataTable loading={loading} data={history} pagination={histPag} onPageChange={setHistPage} columns={[
        { key: 'orderNumber', label: 'Order #' },
        { key: 'status', label: 'Status', render: (r) => <span className="badge bg-slate-100 capitalize">{r.status}</span> },
        { key: 'totalAmount', label: 'Total', render: (r) => `$${r.totalAmount?.toFixed(2)}` },
        { key: 'pickupTime', label: 'Pickup', render: (r) => r.pickupTime ? new Date(r.pickupTime).toLocaleString() : '—' },
        { key: 'createdAt', label: 'Ordered', render: (r) => new Date(r.createdAt).toLocaleString() },
      ]} />
      <Modal open={qrModal} onClose={() => setQrModal(false)} title="Generate QR Menu">
        <form onSubmit={generateQR} className="space-y-4">
          <div><label className="label">Title</label><input className="input" value={qrForm.title} onChange={(e) => setQrForm({ ...qrForm, title: e.target.value })} /></div>
          <div><label className="label">Location</label>
            <select className="input" value={qrForm.location} onChange={(e) => setQrForm({ ...qrForm, location: e.target.value })}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setQrModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Generate</button>
          </div>
        </form>
      </Modal>
      <Modal open={orderModal} onClose={() => setOrderModal(false)} title="Place Pickup Order">
        <form onSubmit={placeOrder} className="space-y-4">
          <div><label className="label">Item</label>
            <select className="input" onChange={(e) => {
              const menu = menus.find((m) => m.items?.some((i) => i._id === e.target.value));
              const item = menu?.items?.find((i) => i._id === e.target.value);
              if (item) setOrderForm({ ...orderForm, items: [{ name: item.name, quantity: 1, price: item.price, menuItemId: item._id }] });
            }}>
              <option value="">Select from menu</option>
              {menus.flatMap((m) => (m.items || []).map((i) => (
                <option key={i._id} value={i._id}>{i.name} — ${i.price}</option>
              )))}
            </select>
          </div>
          <div><label className="label">Pickup Time</label><input className="input" type="datetime-local" value={orderForm.pickupTime} onChange={(e) => setOrderForm({ ...orderForm, pickupTime: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setOrderModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Place Order</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} message="Delete this QR menu?" onCancel={() => setDeleteId(null)} onConfirm={async () => {
        try { await api.delete(`/qr/menus/${deleteId}`); toast.success('Deleted'); refresh(); } catch { toast.error('Delete failed'); }
        setDeleteId(null);
      }} danger />
    </div>
  );
}

import { useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { useMoney } from '@/components/store/money';
import { Button } from '@/components/ui/button';

type Item = { name: string; sku: string | null; variant: string | null; quantity: number; price: string; total: string; image: string | null };
type Order = {
    id: number;
    number: string;
    status: string;
    customer_name: string;
    email: string;
    phone: string;
    address: { name: string; phone: string; line1: string; line2: string | null; city: string; state: string; postal_code: string; country: string };
    subtotal: string;
    discount: string;
    shipping: string;
    tax: string;
    total: string;
    coupon_code: string | null;
    payment_method: string;
    payment_status: string;
    notes: string | null;
    admin_note: string | null;
    status_note: string | null;
    tracking_number: string | null;
    tracking_url: string | null;
    placed: string | null;
    items: Item[];
};

export default function OrderShow({ order, statuses, whatsapp, message }: { order: Order; statuses: { value: string; label: string }[]; whatsapp: string | null; message: string }) {
    const money = useMoney();
    const form = useForm({
        status: order.status,
        payment_status: order.payment_status,
        status_note: order.status_note ?? '',
        admin_note: order.admin_note ?? '',
        tracking_number: order.tracking_number ?? '',
        tracking_url: order.tracking_url ?? '',
    });

    return (
        <AdminPage title={order.number}>
            <div className="grid gap-8 lg:grid-cols-2">
                <section className="space-y-3 text-sm">
                    <p>{order.customer_name} · {order.email} · {order.phone}</p>
                    <p>{order.address.line1}, {order.address.city}, {order.address.state} {order.address.postal_code}</p>
                    <p>Placed {order.placed}</p>
                    {order.notes && <p>Customer note: {order.notes}</p>}
                    <div className="divide-y rounded-xl border">
                        {order.items.map((item) => (
                            <div key={item.name + item.sku} className="flex justify-between px-3 py-2">
                                <span>{item.name}{item.variant ? ` · ${item.variant}` : ''} × {item.quantity}</span>
                                <span>{money(item.total)}</span>
                            </div>
                        ))}
                    </div>
                    <p>Subtotal {money(order.subtotal)} · Discount {money(order.discount)} · Shipping {money(order.shipping)} · Tax {money(order.tax)}</p>
                    <p className="text-base font-medium">Total {money(order.total)} {order.coupon_code && `(${order.coupon_code})`}</p>
                </section>
                <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); form.put(`/admin/orders/${order.id}`); }}>
                    <Field label="Status">
                        <select className={inputClass} value={form.data.status} onChange={(event) => form.setData('status', event.target.value)}>
                            {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                        </select>
                    </Field>
                    <Field label="Payment">
                        <select className={inputClass} value={form.data.payment_status} onChange={(event) => form.setData('payment_status', event.target.value)}>
                            <option value="unpaid">Unpaid</option>
                            <option value="paid">Paid</option>
                            <option value="refunded">Refunded</option>
                        </select>
                    </Field>
                    <Field label="Note for WhatsApp"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.status_note} onChange={(event) => form.setData('status_note', event.target.value)} /></Field>
                    <Field label="Tracking number"><input className={inputClass} value={form.data.tracking_number} onChange={(event) => form.setData('tracking_number', event.target.value)} /></Field>
                    <Field label="Tracking URL"><input className={inputClass} value={form.data.tracking_url} onChange={(event) => form.setData('tracking_url', event.target.value)} /></Field>
                    <Field label="Internal note"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.admin_note} onChange={(event) => form.setData('admin_note', event.target.value)} /></Field>
                    <div className="flex flex-wrap gap-3">
                        <Button type="submit" disabled={form.processing}>Save status</Button>
                        {whatsapp && <a className="inline-flex h-9 items-center rounded-md bg-[#1f6b45] px-4 text-sm text-white" href={whatsapp} target="_blank" rel="noreferrer">Send WhatsApp</a>}
                    </div>
                    <pre className="rounded-lg bg-muted p-3 text-xs whitespace-pre-wrap">{message}</pre>
                </form>
            </div>
        </AdminPage>
    );
}

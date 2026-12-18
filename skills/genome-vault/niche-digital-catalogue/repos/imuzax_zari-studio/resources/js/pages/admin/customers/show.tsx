import { Link } from '@inertiajs/react';
import { AdminPage } from '@/components/admin/ui';
import { useMoney } from '@/components/store/money';

type Order = { id: number; number: string; total: string; status_label: string; placed: string | null };
type Address = { id: number; label: string; line1: string; city: string; phone: string };

export default function CustomerShow({ customer }: { customer: { id: number; name: string; email: string; phone: string | null; joined: string | null; orders: Order[]; addresses: Address[] } }) {
    const money = useMoney();

    return (
        <AdminPage title={customer.name}>
            <p className="text-sm text-muted-foreground">{customer.email} · {customer.phone} · joined {customer.joined}</p>
            <div className="grid gap-6 md:grid-cols-2">
                <section className="divide-y rounded-xl border">
                    {customer.orders.map((order) => (
                        <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex justify-between px-4 py-3 text-sm">
                            <span>{order.number} · {order.status_label}</span>
                            <span>{money(order.total)}</span>
                        </Link>
                    ))}
                </section>
                <section className="space-y-2 text-sm">
                    {customer.addresses.map((address) => <p key={address.id}>{address.label}: {address.line1}, {address.city}</p>)}
                </section>
            </div>
        </AdminPage>
    );
}

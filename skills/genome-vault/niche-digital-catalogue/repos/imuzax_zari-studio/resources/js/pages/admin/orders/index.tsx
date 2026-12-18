import { Link, router } from '@inertiajs/react';
import { AdminPage, inputClass } from '@/components/admin/ui';
import { useMoney } from '@/components/store/money';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Paginator } from '@/types/commerce';

type Order = { id: number; number: string; customer: string; total: string; status: string; status_label: string; payment_status: string; placed: string | null };

export default function Orders({ orders, statuses, filters }: { orders: Paginator<Order>; statuses: { value: string; label: string }[]; filters: { q: string; status: string } }) {
    const money = useMoney();

    return (
        <AdminPage title="Orders">
            <form className="flex flex-wrap gap-2">
                <input className={`${inputClass} max-w-xs`} name="q" defaultValue={filters.q} placeholder="Order or customer" />
                <select className={`${inputClass} max-w-xs`} name="status" defaultValue={filters.status}>
                    <option value="">All statuses</option>
                    {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                </select>
                <Button type="submit" variant="outline">Filter</Button>
            </form>
            <div className="overflow-x-auto rounded-xl border">
                <table className="w-full text-sm">
                    <tbody>
                        {orders.data.map((order) => (
                            <tr key={order.id} className="border-b">
                                <td className="p-3"><Link href={`/admin/orders/${order.id}`} className="font-medium underline">{order.number}</Link><div className="text-xs text-muted-foreground">{order.customer}</div></td>
                                <td>{money(order.total)}</td>
                                <td><Badge variant="secondary">{order.status_label}</Badge></td>
                                <td>{order.payment_status}</td>
                                <td className="pr-3 text-right text-muted-foreground">{order.placed}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex gap-3 text-sm">
                {orders.current_page > 1 && <button type="button" onClick={() => router.get('/admin/orders', { ...filters, page: orders.current_page - 1 })}>Previous</button>}
                {orders.current_page < orders.last_page && <button type="button" onClick={() => router.get('/admin/orders', { ...filters, page: orders.current_page + 1 })}>Next</button>}
            </div>
        </AdminPage>
    );
}

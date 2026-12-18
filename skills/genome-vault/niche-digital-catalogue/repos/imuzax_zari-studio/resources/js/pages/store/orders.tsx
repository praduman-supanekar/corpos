import { Link } from '@inertiajs/react';
import { useMoney } from '@/components/store/money';
import { Pagination } from '@/components/store/product-card';
import { Seo } from '@/components/store/seo';
import type { Paginator } from '@/types/commerce';

type OrderCard = { id: number; number: string; status_label: string; total: string; placed: string | null; payment_status: string };

export default function Orders({ orders }: { orders: Paginator<OrderCard> }) {
    const money = useMoney();

    return (
        <div className="mx-auto max-w-3xl px-4 py-10">
            <Seo title="Orders" path="/account/orders" />
            <h1 className="font-display text-4xl">Orders</h1>
            <div className="mt-6 grid gap-3">
                {orders.data.map((order) => (
                    <Link key={order.id} href={`/account/orders/${order.id}`} className="flex items-center justify-between border border-[#e2d9cc] px-4 py-3 text-sm">
                        <span>{order.number}<br /><span className="text-[#8a7d70]">{order.placed} · {order.status_label}</span></span>
                        <span>{money(order.total)}</span>
                    </Link>
                ))}
            </div>
            <Pagination current={orders.current_page} last={orders.last_page} />
        </div>
    );
}

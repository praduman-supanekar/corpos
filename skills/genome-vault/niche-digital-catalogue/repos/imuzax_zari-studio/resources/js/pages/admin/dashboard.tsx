import { Link } from '@inertiajs/react';
import { useMoney } from '@/components/store/money';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Head } from '@inertiajs/react';

type Order = { id: number; number: string; customer: string; total: string; status_label: string; placed: string | null };
type Stock = { id: number; name: string; stock: number; sku: string | null };

export default function Dashboard({
    stats,
    recentOrders,
    lowStock,
}: {
    stats: Record<string, string | number>;
    recentOrders: Order[];
    lowStock: Stock[];
}) {
    const money = useMoney();
    const cards = [
        ['Revenue', money(String(stats.revenue))],
        ['Orders', stats.orders],
        ['Pending', stats.pending],
        ['Customers', stats.customers],
        ['New inquiries', stats.inquiries],
        ['Reviews waiting', stats.reviews],
    ];

    return (
        <div className="flex flex-col gap-6 p-4">
            <Head title="Dashboard" />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {cards.map(([label, value]) => (
                    <div key={String(label)} className="rounded-xl border p-4">
                        <p className="text-sm text-muted-foreground">{label}</p>
                        <p className="mt-2 text-2xl font-semibold">{value}</p>
                    </div>
                ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-xl border">
                    <div className="flex items-center justify-between border-b px-4 py-3">
                        <h2 className="font-medium">Recent orders</h2>
                        <Link href="/admin/orders" className="text-sm underline">All</Link>
                    </div>
                    <div className="divide-y">
                        {recentOrders.map((order) => (
                            <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex items-center justify-between px-4 py-3 text-sm">
                                <span>{order.number}<br /><span className="text-muted-foreground">{order.customer}</span></span>
                                <span className="text-right">{money(order.total)}<br /><Badge variant="secondary">{order.status_label}</Badge></span>
                            </Link>
                        ))}
                    </div>
                </section>
                <section className="rounded-xl border">
                    <div className="border-b px-4 py-3"><h2 className="font-medium">Low stock</h2></div>
                    <div className="divide-y">
                        {lowStock.length === 0 && <p className="px-4 py-6 text-sm text-muted-foreground">Stock looks healthy.</p>}
                        {lowStock.map((product) => (
                            <Link key={product.id} href={`/admin/products/${product.id}/edit`} className="flex justify-between px-4 py-3 text-sm">
                                <span>{product.name}</span><span>{product.stock}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
            <Link href="/admin/products/create" className={buttonVariants()}>Add product</Link>
        </div>
    );
}

import { useMoney } from '@/components/store/money';
import { Seo } from '@/components/store/seo';

type Item = { name: string; variant: string | null; quantity: number; total: string; image: string | null };
type Order = {
    id: number;
    number: string;
    status_label: string;
    total: string;
    payment_method: string;
    payment_status: string;
    placed: string | null;
    address: string;
    items: Item[];
    subtotal: string;
    discount: string;
    shipping: string;
    tax: string;
    notes: string | null;
    tracking_number: string | null;
    tracking_url: string | null;
};

export default function OrderShow({ order }: { order: Order }) {
    const money = useMoney();

    return (
        <div className="mx-auto max-w-3xl px-4 py-10">
            <Seo title={order.number} path={`/account/orders/${order.id}`} />
            <p className="text-sm text-[#8a7d70]">{order.placed}</p>
            <h1 className="font-display text-4xl">{order.number}</h1>
            <p className="mt-2 text-sm">{order.status_label} · {order.payment_method} · {order.payment_status}</p>
            {order.tracking_number && (
                <p className="mt-2 text-sm">
                    Tracking {order.tracking_url ? <a className="underline" href={order.tracking_url}>{order.tracking_number}</a> : order.tracking_number}
                </p>
            )}
            <p className="mt-4 text-sm text-[#5c534c]">{order.address}</p>
            <div className="mt-6 grid gap-3">
                {order.items.map((item) => (
                    <div key={item.name + item.quantity} className="flex justify-between text-sm">
                        <span>{item.name}{item.variant ? ` · ${item.variant}` : ''} × {item.quantity}</span>
                        <span>{money(item.total)}</span>
                    </div>
                ))}
            </div>
            <p className="mt-4 text-sm">Total {money(order.total)}</p>
        </div>
    );
}

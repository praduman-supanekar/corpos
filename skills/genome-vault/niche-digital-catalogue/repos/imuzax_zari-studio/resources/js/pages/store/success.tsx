import { Link } from '@inertiajs/react';
import { useMoney } from '@/components/store/money';
import { Seo } from '@/components/store/seo';

type Props = {
    order: {
        number: string;
        total: string;
        payment_method: string;
        email: string;
        items: { name: string; variant: string | null; quantity: number; total: string; image: string | null }[];
    };
    payment: { upi_id: string; bank_details: string };
};

export default function Success({ order, payment }: Props) {
    const money = useMoney();

    return (
        <div className="mx-auto max-w-2xl px-4 py-16">
            <Seo title="Order confirmed" path="/order/confirmed" />
            <p className="text-[11px] tracking-[0.18em] text-[#9c4221] uppercase">You're all set</p>
            <h1 className="mt-2 font-display text-5xl">Thanks, we've got it.</h1>
            <p className="mt-4 text-sm leading-6 text-[#5c534c]">
                {order.number} is confirmed. We'll email {order.email}. Total {money(order.total)}.
            </p>
            {order.payment_method === 'upi' && (
                <p className="mt-4 text-sm">Pay {money(order.total)} on UPI {payment.upi_id}. Put {order.number} in the note so we can match it.</p>
            )}
            {order.payment_method === 'bank' && (
                <pre className="mt-4 text-sm whitespace-pre-wrap">{payment.bank_details}</pre>
            )}
            <div className="mt-8 grid gap-3">
                {order.items.map((item) => (
                    <p key={item.name + item.quantity} className="flex justify-between text-sm">
                        <span>{item.name}{item.variant ? ` · ${item.variant}` : ''} × {item.quantity}</span>
                        <span>{money(item.total)}</span>
                    </p>
                ))}
            </div>
            <Link href="/products" className="mt-8 inline-block underline">Back to the shop</Link>
        </div>
    );
}

import { Link, useForm, usePage } from '@inertiajs/react';
import { useMoney } from '@/components/store/money';
import { Seo } from '@/components/store/seo';

type OrderCard = { id: number; number: string; status_label: string; total: string; placed: string | null };
type Address = { id: number; label: string; name: string; line1: string; city: string; phone: string };

export default function Account({ orders, addresses }: { orders: OrderCard[]; addresses: Address[] }) {
    const { auth } = usePage().props;
    const money = useMoney();
    const profile = useForm({ name: auth.user?.name ?? '', phone: auth.user?.phone ?? '' });
    const address = useForm({ label: 'Home', name: auth.user?.name ?? '', phone: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'India', is_default: true });

    return (
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10">
            <Seo title="Account" path="/account" />
            <div>
                <h1 className="font-display text-4xl">Hello, {auth.user?.name}</h1>
                <div className="mt-3 flex gap-4 text-sm">
                    <Link href="/account/orders" className="underline">Orders</Link>
                    <Link href="/wishlist" className="underline">Wishlist</Link>
                    <Link href="/settings/security" className="underline">Security</Link>
                </div>
            </div>
            <section>
                <h2 className="font-display text-2xl">Recent orders</h2>
                <div className="mt-4 grid gap-3">
                    {orders.length === 0 && <p className="text-sm">No orders yet.</p>}
                    {orders.map((order) => (
                        <Link key={order.id} href={`/account/orders/${order.id}`} className="flex justify-between border border-[#e2d9cc] px-4 py-3 text-sm">
                            <span>{order.number} · {order.status_label}</span>
                            <span>{money(order.total)}</span>
                        </Link>
                    ))}
                </div>
            </section>
            <section className="grid gap-8 md:grid-cols-2">
                <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); profile.put('/account/profile'); }}>
                    <h2 className="font-display text-2xl">Profile</h2>
                    <input className="field" value={profile.data.name} onChange={(event) => profile.setData('name', event.target.value)} />
                    <input className="field" placeholder="Phone" value={profile.data.phone} onChange={(event) => profile.setData('phone', event.target.value)} />
                    <button className="w-fit bg-[#1c1612] px-4 py-2 text-sm text-white">Save</button>
                </form>
                <div>
                    <h2 className="font-display text-2xl">Addresses</h2>
                    {addresses.map((item) => (
                        <div key={item.id} className="mt-3 flex justify-between text-sm">
                            <span>{item.label}: {item.line1}, {item.city}</span>
                            <Link href={`/account/addresses/${item.id}`} method="delete" as="button" className="text-xs underline">Remove</Link>
                        </div>
                    ))}
                    <form className="mt-4 grid gap-2" onSubmit={(event) => { event.preventDefault(); address.post('/account/addresses', { preserveScroll: true, onSuccess: () => address.reset('line1', 'line2', 'city', 'postal_code') }); }}>
                        <input className="field" placeholder="Label" value={address.data.label} onChange={(event) => address.setData('label', event.target.value)} />
                        <input className="field" placeholder="Name" value={address.data.name} onChange={(event) => address.setData('name', event.target.value)} />
                        <input className="field" placeholder="Phone" value={address.data.phone} onChange={(event) => address.setData('phone', event.target.value)} />
                        <input className="field" placeholder="Address" value={address.data.line1} onChange={(event) => address.setData('line1', event.target.value)} />
                        <input className="field" placeholder="City" value={address.data.city} onChange={(event) => address.setData('city', event.target.value)} />
                        <input className="field" placeholder="State" value={address.data.state} onChange={(event) => address.setData('state', event.target.value)} />
                        <input className="field" placeholder="PIN" value={address.data.postal_code} onChange={(event) => address.setData('postal_code', event.target.value)} />
                        <button className="w-fit border border-[#1c1612] px-4 py-2 text-sm">Add address</button>
                    </form>
                </div>
            </section>
        </div>
    );
}

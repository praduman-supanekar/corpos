import { Link, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useMoney } from '@/components/store/money';
import { Seo } from '@/components/store/seo';
import type { CartSummary } from '@/types/commerce';

type Address = {
    id: number;
    label: string;
    name: string;
    phone: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postal_code: string;
    country: string;
};

type Props = {
    cart: CartSummary;
    addresses: Address[];
    payment: { cod: boolean; upi_id: string; bank_details: string };
    customer: { name: string; email: string; phone: string };
};

export default function Checkout({ cart, addresses, payment, customer }: Props) {
    const money = useMoney();
    const form = useForm({
        customer_name: customer.name,
        email: customer.email,
        phone: customer.phone,
        shipping_name: customer.name,
        shipping_phone: customer.phone,
        shipping_line1: '',
        shipping_line2: '',
        shipping_city: '',
        shipping_state: '',
        shipping_postal_code: '',
        shipping_country: 'India',
        payment_method: payment.cod ? 'cod' : 'upi',
        notes: '',
        save_address: false,
    });

    const fill = (address: Address) => {
        form.setData({
            ...form.data,
            shipping_name: address.name,
            shipping_phone: address.phone,
            shipping_line1: address.line1,
            shipping_line2: address.line2 || '',
            shipping_city: address.city,
            shipping_state: address.state,
            shipping_postal_code: address.postal_code,
            shipping_country: address.country,
        });
    };

    const methods = [
        payment.cod ? { id: 'cod', title: 'Cash on delivery', detail: 'Pay when the parcel arrives.' } : null,
        { id: 'upi', title: 'UPI', detail: payment.upi_id ? `Pay ${payment.upi_id}` : 'Pay from your UPI app.' },
        { id: 'bank', title: 'Bank transfer', detail: 'Transfer, then we pack the order.' },
    ].filter((method): method is { id: string; title: string; detail: string } => method !== null);

    return (
        <form
            className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 md:px-6 md:py-12 lg:grid-cols-[minmax(0,1fr)_340px]"
            onSubmit={(event) => {
                event.preventDefault();
                form.post('/checkout');
            }}
        >
            <Seo title="Checkout" path="/checkout" />
            <div>
                <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
                <p className="mt-2 text-sm text-[#5c6570]">Packed at the Sitapura bench in Jaipur. An account is optional.</p>

                {addresses.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                        {addresses.map((address) => (
                            <button type="button" key={address.id} onClick={() => fill(address)} className="press rounded-full border border-[#e6e8ec] bg-white px-3.5 py-2 text-left text-sm hover:border-[#1c1714]">
                                {address.label}: {address.line1}
                            </button>
                        ))}
                    </div>
                )}

                <section className="mt-6 rounded-2xl bg-white p-5">
                    <h2 className="text-lg font-semibold">Where it should go</h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <Field label="Full name" error={form.errors.customer_name}>
                            <input className="field" autoComplete="name" value={form.data.customer_name} onChange={(event) => form.setData('customer_name', event.target.value)} />
                        </Field>
                        <Field label="Email" error={form.errors.email}>
                            <input className="field" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                        </Field>
                        <Field label="Phone" error={form.errors.phone}>
                            <input className="field" autoComplete="tel" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                        </Field>
                        <Field label="Recipient" error={form.errors.shipping_name}>
                            <input className="field" value={form.data.shipping_name} onChange={(event) => form.setData('shipping_name', event.target.value)} />
                        </Field>
                        <Field label="Address" error={form.errors.shipping_line1} className="md:col-span-2">
                            <input className="field" autoComplete="address-line1" value={form.data.shipping_line1} onChange={(event) => form.setData('shipping_line1', event.target.value)} />
                        </Field>
                        <Field label="Apartment, landmark" error={form.errors.shipping_line2} className="md:col-span-2">
                            <input className="field" value={form.data.shipping_line2} onChange={(event) => form.setData('shipping_line2', event.target.value)} />
                        </Field>
                        <Field label="City" error={form.errors.shipping_city}>
                            <input className="field" value={form.data.shipping_city} onChange={(event) => form.setData('shipping_city', event.target.value)} />
                        </Field>
                        <Field label="State" error={form.errors.shipping_state}>
                            <input className="field" value={form.data.shipping_state} onChange={(event) => form.setData('shipping_state', event.target.value)} />
                        </Field>
                        <Field label="PIN code" error={form.errors.shipping_postal_code}>
                            <input className="field" inputMode="numeric" autoComplete="postal-code" value={form.data.shipping_postal_code} onChange={(event) => form.setData('shipping_postal_code', event.target.value)} />
                        </Field>
                        <Field label="Delivery phone" error={form.errors.shipping_phone}>
                            <input className="field" autoComplete="tel" value={form.data.shipping_phone} onChange={(event) => form.setData('shipping_phone', event.target.value)} />
                        </Field>
                    </div>
                    <label className="mt-4 grid gap-1.5 text-sm">
                        <span className="font-medium">Note for the shop</span>
                        <textarea className="field min-h-24 py-2" placeholder="Gift wrap, a card, a landmark" value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} />
                    </label>
                    {customer.email && (
                        <label className="mt-4 flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.save_address} onChange={(event) => form.setData('save_address', event.target.checked)} className="size-4 accent-[#1c1714]" />
                            Save this address
                        </label>
                    )}
                </section>
            </div>

            <aside className="rounded-2xl bg-white p-5 lg:sticky lg:top-28">
                <h2 className="text-lg font-semibold">Your order</h2>
                <ul className="mt-4 grid gap-3">
                    {cart.items.map((item) => (
                        <li key={item.key} className="flex gap-3">
                            <Link href={`/product/${item.slug}`} className="size-16 shrink-0 overflow-hidden rounded-xl bg-[#f3eee6]">
                                {item.image && <img src={item.image} alt={item.image_alt} className="h-full w-full object-cover" />}
                            </Link>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium">{item.name}</p>
                                <p className="text-xs text-[#5c6570]">{item.variant_label ? `${item.variant_label} · ` : ''}Qty {item.quantity}</p>
                            </div>
                            <p className="text-sm">{money(item.line_total)}</p>
                        </li>
                    ))}
                </ul>
                <dl className="mt-4 grid gap-1.5 border-t border-[#e6e8ec] pt-3 text-sm text-[#3c4450]">
                    <Row label="Subtotal" value={money(cart.subtotal)} />
                    {Number(cart.discount) > 0 && <Row label="Discount" value={`− ${money(cart.discount)}`} />}
                    <Row label="Shipping" value={Number(cart.shipping) === 0 ? 'Free' : money(cart.shipping)} />
                    <div className="mt-1 flex justify-between border-t border-[#e6e8ec] pt-2 text-base font-semibold text-[#1c1714]">
                        <dt>Total</dt>
                        <dd>{money(cart.total)}</dd>
                    </div>
                </dl>

                <fieldset className="mt-5">
                    <legend className="text-sm font-semibold">Payment</legend>
                    <div className="mt-2 grid gap-2">
                        {methods.map((method) => {
                            const selected = form.data.payment_method === method.id;

                            return (
                                <label key={method.id} className={`press grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-xl border px-3 py-2.5 ${selected ? 'border-[#1c1714] bg-[#f3eee6]' : 'border-[#e6e8ec] hover:border-[#1c1714]'}`}>
                                    <input type="radio" name="payment_method" checked={selected} onChange={() => form.setData('payment_method', method.id)} className="mt-1 accent-[#1c1714]" />
                                    <span className="text-sm font-medium">{method.title}</span>
                                    <span className="col-start-2 text-xs text-[#5c6570]">{method.detail}</span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
                {form.data.payment_method === 'bank' && (
                    <pre className="mt-3 rounded-xl bg-[#f3eee6] px-3 py-2 text-xs whitespace-pre-wrap text-[#3c4450]">{payment.bank_details}</pre>
                )}
                {Object.values(form.errors).length > 0 && (
                    <p className="mt-3 text-sm text-[#9c4221]">{Object.values(form.errors)[0]}</p>
                )}
                <button disabled={form.processing || cart.items.length === 0} className="press mt-4 h-12 w-full rounded-full bg-[#1c1714] text-sm font-medium text-white hover:bg-[#14110e] disabled:opacity-40">
                    {form.processing ? 'Placing order…' : `Place order · ${money(cart.total)}`}
                </button>
            </aside>
        </form>
    );
}

function Field({ label, error, className = '', children }: { label: string; error?: string; className?: string; children: ReactNode }) {
    return (
        <label className={`grid gap-1.5 text-sm ${className}`}>
            <span className="font-medium text-[#1c1714]">{label}</span>
            {children}
            {error && <span className="text-[#9c4221]">{error}</span>}
        </label>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between">
            <dt>{label}</dt>
            <dd>{value}</dd>
        </div>
    );
}

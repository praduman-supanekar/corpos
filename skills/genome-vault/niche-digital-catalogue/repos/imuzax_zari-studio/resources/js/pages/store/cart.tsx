import { Link, useForm, usePage } from '@inertiajs/react';
import { useMoney } from '@/components/store/money';
import { Seo } from '@/components/store/seo';
import type { CartLine, CartSummary } from '@/types/commerce';

export default function Cart({ cart }: { cart: CartSummary }) {
    const money = useMoney();
    const { store } = usePage().props;
    const coupon = useForm({ code: '' });
    const freeOver = Number(store.free_shipping_over);
    const short = Math.max(0, freeOver - Number(cart.subtotal));

    return (
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 md:px-6 md:py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Seo title="Your bag" path="/cart" />
            <div>
                <div className="flex items-end justify-between gap-4">
                    <h1 className="text-3xl font-semibold tracking-tight">Your bag</h1>
                    <p className="text-sm text-[#5c6570]">{cart.count} {cart.count === 1 ? 'piece' : 'pieces'}</p>
                </div>
                {cart.items.length === 0 ? (
                    <div className="mt-6 rounded-2xl bg-white px-6 py-10">
                        <p className="text-[#3c4450]">Nothing in the bag yet.</p>
                        <Link href="/products" className="press mt-4 inline-flex h-11 items-center rounded-full bg-[#1c1714] px-5 text-sm font-medium text-white hover:bg-[#14110e]">
                            Shop the store
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 divide-y divide-[#e6e8ec] rounded-2xl bg-white px-4 sm:px-5">
                        {cart.items.map((item) => (
                            <Line key={item.key} item={item} />
                        ))}
                    </div>
                )}
            </div>
            <aside className="rounded-2xl bg-white p-5 lg:sticky lg:top-28">
                <h2 className="text-lg font-semibold">Summary</h2>
                <dl className="mt-4 grid gap-2 text-sm text-[#3c4450]">
                    <Row label="Subtotal" value={money(cart.subtotal)} />
                    {Number(cart.discount) > 0 && <Row label={cart.coupon ? cart.coupon.code : 'Discount'} value={`− ${money(cart.discount)}`} />}
                    <Row label="Shipping" value={Number(cart.shipping) === 0 ? 'Free' : money(cart.shipping)} />
                    {Number(cart.tax) > 0 && <Row label="Tax" value={money(cart.tax)} />}
                    <div className="mt-1 flex justify-between border-t border-[#e6e8ec] pt-3 text-base font-semibold text-[#1c1714]">
                        <dt>Total</dt>
                        <dd>{money(cart.total)}</dd>
                    </div>
                </dl>
                {short > 0 && cart.items.length > 0 && (
                    <p className="mt-3 text-xs leading-5 text-[#5c6570]">Add {money(short)} more for free shipping.</p>
                )}
                <form
                    className="mt-4 flex gap-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        coupon.post('/cart/coupon', { preserveScroll: true, onSuccess: () => coupon.reset() });
                    }}
                >
                    <input className="field" placeholder="PLATE10" value={coupon.data.code} onChange={(event) => coupon.setData('code', event.target.value)} />
                    <button disabled={coupon.processing} className="press h-12 shrink-0 rounded-full border border-[#1c1714] px-4 text-sm font-medium text-[#1c1714] hover:bg-[#1c1714] hover:text-white disabled:opacity-40">
                        Apply
                    </button>
                </form>
                {cart.coupon && (
                    <Link href="/cart/coupon" method="delete" as="button" preserveScroll className="press mt-2 text-sm text-[#5c6570] hover:text-[#1c1714]">
                        Remove {cart.coupon.code}
                    </Link>
                )}
                {cart.coupon_error && <p className="mt-2 text-sm text-[#9c4221]">{cart.coupon_error}</p>}
                <Link href="/checkout" className={`press mt-4 flex h-12 items-center justify-center rounded-full bg-[#1c1714] text-sm font-medium text-white hover:bg-[#14110e] ${cart.items.length === 0 ? 'pointer-events-none opacity-40' : ''}`}>
                    Checkout · {money(cart.total)}
                </Link>
                <Link href="/products" className="mt-3 block text-center text-sm text-[#5c6570] hover:text-[#1c1714]">Continue shopping</Link>
            </aside>
        </div>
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

function Line({ item }: { item: CartLine }) {
    const money = useMoney();

    return (
        <article className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 py-5">
            <Link href={`/product/${item.slug}`} className="aspect-square overflow-hidden rounded-xl bg-[#f3eee6]">
                {item.image && <img src={item.image} alt={item.image_alt} className="h-full w-full object-cover" />}
            </Link>
            <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <Link href={`/product/${item.slug}`} className="font-medium">{item.name}</Link>
                        {item.variant_label && <p className="text-sm text-[#5c6570]">{item.variant_label}</p>}
                        <p className="mt-0.5 text-sm text-[#5c6570]">{money(item.unit_price)} each</p>
                    </div>
                    <p className="text-sm font-medium">{money(item.line_total)}</p>
                </div>
                <div className="mt-3 flex items-center gap-3">
                    <Qty itemKey={item.key} quantity={item.quantity} stock={item.stock} />
                    <Link href={`/cart/${item.key}`} method="delete" as="button" preserveScroll className="press text-sm text-[#5c6570] hover:text-[#9c4221]">
                        Remove
                    </Link>
                </div>
            </div>
        </article>
    );
}

function Qty({ itemKey, quantity, stock }: { itemKey: string; quantity: number; stock: number }) {
    const form = useForm({ quantity });
    const cap = stock > 0 ? Math.min(stock, 20) : 20;

    const set = (next: number) => {
        form.transform(() => ({ quantity: next }));
        form.patch(`/cart/${itemKey}`, { preserveScroll: true });
    };

    return (
        <div className="flex h-10 items-center rounded-full border border-[#e6e8ec] bg-[#f3eee6]">
            <button type="button" aria-label="Decrease quantity" disabled={form.processing || quantity <= 1} onClick={() => set(quantity - 1)} className="press grid size-10 place-items-center text-lg disabled:opacity-30">−</button>
            <span className="w-6 text-center text-sm">{quantity}</span>
            <button type="button" aria-label="Increase quantity" disabled={form.processing || quantity >= cap} onClick={() => set(quantity + 1)} className="press grid size-10 place-items-center text-lg disabled:opacity-30">+</button>
        </div>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import { useMoney } from '@/components/store/money';
import type { ProductCard as ProductCardData } from '@/types/commerce';

export function Stars({ value }: { value: number }) {
    return (
        <span className="text-[12px] tracking-tight text-[#c2185b]" aria-label={`${value} stars`}>
            {'★★★★★'.slice(0, Math.round(value))}
            <span className="text-[#f0d0dc]">{'★★★★★'.slice(Math.round(value))}</span>
        </span>
    );
}

export function ProductCard({ product }: { product: ProductCardData }) {
    const money = useMoney();
    const { auth } = usePage().props;
    const [adding, setAdding] = useState(false);
    const price = Number(product.price);
    const compare = Number(product.compare_price || 0);
    const onSale = compare > price;
    const off = onSale ? Math.round((1 - price / compare) * 100) : null;

    const add = () => {
        setAdding(true);
        router.post('/cart', {
            product_id: product.id,
            quantity: 1,
            ...(product.default_variant_id ? { variant_id: product.default_variant_id } : {}),
        }, {
            preserveScroll: true,
            onFinish: () => setAdding(false),
        });
    };

    return (
        <article className="group flex h-full flex-col transition duration-300 hover:-translate-y-1">
            <div className="relative overflow-hidden rounded-2xl bg-[#f7f2f4]">
                <Link href={`/product/${product.slug}`} className="block">
                    <span className="block aspect-square">
                        {product.image ? (
                            <img src={product.image} alt={product.image_alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
                        ) : (
                            <span className="grid h-full place-items-center px-3 text-center text-sm">{product.name}</span>
                        )}
                    </span>
                </Link>
                {off !== null && <span className="absolute top-2 left-2 rounded-full bg-[#c2185b] px-2 py-0.5 text-[10px] font-semibold text-white">{off}% off</span>}
                <Link
                    href={auth.user ? `/wishlist/${product.id}` : '/login'}
                    method={auth.user ? 'post' : 'get'}
                    as="button"
                    aria-label={`Save ${product.name}`}
                    className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-white text-[#c2185b] shadow-sm"
                >
                    <Heart className="size-3.5" />
                </Link>
            </div>
            <div className="flex flex-1 flex-col pt-3">
                <Link href={`/product/${product.slug}`} className="line-clamp-2 text-sm font-medium leading-5">{product.name}</Link>
                <p className="mt-1 text-sm">
                    <span className="font-semibold text-[#c2185b]">{money(product.price)}</span>
                    {onSale && <span className="ml-2 text-xs text-[#999] line-through">{money(product.compare_price || 0)}</span>}
                </p>
                <button type="button" disabled={!product.in_stock || adding} onClick={add} className="mt-2 w-fit text-xs font-medium text-[#c2185b] disabled:opacity-40">
                    {adding ? 'Adding…' : product.in_stock ? 'Add to bag' : 'Sold out'}
                </button>
            </div>
        </article>
    );
}

export function Pagination({ current, last }: { current: number; last: number }) {
    const { url } = usePage();
    if (last <= 1) {
        return null;
    }
    const href = (page: number) => {
        const [path, query = ''] = url.split('?');
        const params = new URLSearchParams(query);
        params.set('page', String(page));
        return `${path}?${params.toString()}`;
    };
    return (
        <nav className="mt-12 flex items-center justify-center gap-3 text-sm">
            {current > 1 && <Link href={href(current - 1)}>Previous</Link>}
            <span>{current} / {last}</span>
            {current < last && <Link href={href(current + 1)}>Next</Link>}
        </nav>
    );
}

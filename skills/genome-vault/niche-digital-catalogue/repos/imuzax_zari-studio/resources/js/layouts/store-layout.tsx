import { Link, usePage } from '@inertiajs/react';
import { Heart, RefreshCcw, Search, ShoppingBag, Store, Truck, UserRound, Wallet } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ZariMark } from '@/components/store/logo';
import { useMoney } from '@/components/store/money';

export default function StoreLayout({ children }: { children: ReactNode }) {
    const { store, auth, bag, wishlistCount, navCategories } = usePage().props;
    const money = useMoney();
    const [searchOpen, setSearchOpen] = useState(false);
    const whatsapp = store.whatsapp.replace(/\D/g, '');

    return (
        <div className="storefront min-h-screen bg-white text-[#1c1412]">
            <div className="bg-[#c2185b] text-white">
                <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-4 px-3 text-[11px] md:h-9 md:px-6 md:text-[12px]">
                    <p className="truncate tracking-wide">{store.announcement || 'Gold plate · Silver plate · Free shipping over ₹1,999'}</p>
                    <div className="hidden shrink-0 items-center gap-5 md:flex">
                        <Link href={auth.user ? '/account/orders' : '/login'} className="hover:text-white">Track order</Link>
                        <Link href="/contact" className="hover:text-white">Stores</Link>
                        {whatsapp && <a href={`https://wa.me/${whatsapp}`} className="hover:text-white">WhatsApp</a>}
                    </div>
                </div>
            </div>
            <header className="sticky top-0 z-40 border-b border-[#f0e6d4] bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 lg:h-[78px] lg:gap-4 lg:px-6">
                    <Link href="/" className="flex min-w-0 shrink items-center gap-2" aria-label={store.site_name}>
                        <ZariMark className="size-9 shrink-0 text-[#c2185b] lg:size-11" />
                        <span className="min-w-0 leading-none">
                            <span className="block truncate font-display text-2xl tracking-wide text-[#1a1a1a] lg:text-[1.7rem]">{store.site_name.split(' ')[0] || store.site_name}</span>
                            <span className="mt-0.5 block text-[8px] tracking-[0.32em] text-[#c2185b] uppercase lg:text-[9px] lg:tracking-[0.42em]">{store.site_name.includes(' ') ? store.site_name.split(' ').slice(1).join(' ') : 'Jewellery'}</span>
                        </span>
                    </Link>
                    <form action="/products" className="mx-6 hidden min-w-0 flex-1 lg:block">
                        <div className="flex items-center rounded-full border border-[#eadfce] bg-[#fbf8f3] px-4">
                            <Search className="size-4 text-[#c2185b]" />
                            <input name="q" placeholder="Search necklaces, earrings, rings, bracelets" className="h-11 w-full bg-transparent px-3 text-sm outline-none" />
                        </div>
                    </form>
                    <div className="ml-auto flex items-center gap-1">
                        <button type="button" aria-label="Search" className="grid size-10 place-items-center lg:hidden" onClick={() => setSearchOpen((value) => !value)}>
                            <Search className="size-[18px]" />
                        </button>
                        <Icon href={auth.user ? '/wishlist' : '/login'} label="Wishlist">
                            <Heart className="size-[18px]" />
                            {wishlistCount > 0 && <Count value={wishlistCount} />}
                        </Icon>
                        <Icon href={auth.user ? '/account' : '/login'} label="Account" className="hidden sm:grid"><UserRound className="size-[18px]" /></Icon>
                        <Icon href="/cart" label="Bag">
                            <ShoppingBag className="size-[18px]" />
                            {bag.count > 0 && <Count value={bag.count} />}
                        </Icon>
                    </div>
                </div>
                {searchOpen && (
                    <form action="/products" className="border-t border-[#f0e6d4] px-4 py-3 lg:hidden">
                        <input name="q" autoFocus placeholder="Search jewellery" className="h-11 w-full rounded-full border border-[#eadfce] px-4 text-sm outline-none" />
                    </form>
                )}
                <nav className="shelf flex gap-2 overflow-x-auto px-3 pb-2 lg:hidden">
                    <Chip href="/products?gender=women">Women</Chip>
                    <Chip href="/products?gender=men">Men</Chip>
                    {navCategories.map((category) => (
                        <Chip key={category.slug} href={`/products?category=${category.slug}`}>{category.name}</Chip>
                    ))}
                    <Chip href="/collections">Collections</Chip>
                    <Chip href="/collection/under-999">Offers</Chip>
                </nav>
                <nav className="mx-auto hidden max-w-7xl items-center justify-center gap-1 px-6 lg:flex">
                    {navCategories.map((category) => (
                        <div key={category.slug} className="group relative">
                            <Link href={`/products?category=${category.slug}`} className="inline-flex h-11 items-center px-4 text-[12px] tracking-[0.16em] text-[#1a1a1a] uppercase hover:text-[#c2185b]">{category.name}</Link>
                            {category.children && category.children.length > 0 && (
                                <div className="invisible absolute top-full left-0 z-50 min-w-52 border border-[#f0e6d4] bg-white p-3 opacity-0 shadow-xl group-hover:visible group-hover:opacity-100">
                                    <Link href={`/products?category=${category.slug}`} className="block px-3 py-2 text-sm font-medium text-[#c2185b]">All {category.name}</Link>
                                    {category.children.map((child) => (
                                        <Link key={child.slug} href={`/products?category=${child.slug}`} className="block px-3 py-2 text-sm text-[#3c2c28] hover:bg-[#fbf8f3]">{child.name}</Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    <Link href="/products?gender=women" className="inline-flex h-11 items-center px-4 text-[12px] tracking-[0.16em] uppercase hover:text-[#c2185b]">Women</Link>
                    <Link href="/products?gender=men" className="inline-flex h-11 items-center px-4 text-[12px] tracking-[0.16em] uppercase hover:text-[#c2185b]">Men</Link>
                    <Link href="/collections" className="inline-flex h-11 items-center px-4 text-[12px] tracking-[0.16em] uppercase hover:text-[#c2185b]">Collections</Link>
                    <Link href="/collection/under-999" className="inline-flex h-11 items-center px-4 text-[12px] tracking-[0.16em] text-[#c2185b] uppercase">Offers</Link>
                </nav>
            </header>
            <main className={bag.count > 0 ? 'pb-40 lg:pb-0' : 'pb-20 lg:pb-0'}>{children}</main>
            <section className="border-y border-[#f3d5e2] bg-[#fff7f9]">
                <div className="mx-auto grid max-w-7xl grid-cols-2 divide-[#f3d5e2] lg:grid-cols-4 lg:divide-x">
                    <Promise icon={<Truck className="size-5" />} title="Free shipping" detail={`Over ${money(store.free_shipping_over)}`} />
                    <Promise icon={<RefreshCcw className="size-5" />} title="Easy returns" detail="7 days, unworn" />
                    <Promise icon={<Wallet className="size-5" />} title="Pay your way" detail="COD, UPI, or transfer" />
                    <Promise icon={<Store className="size-5" />} title="Jaipur atelier" detail="See it on the tray" />
                </div>
            </section>
            <footer className="border-t-4 border-[#c2185b] bg-white pb-24 lg:pb-0">
                <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:px-6">
                    <div>
                        <p className="flex items-center gap-2.5 font-display text-3xl text-[#c2185b]">
                            <ZariMark className="size-10 shrink-0" />
                            {store.site_name}
                        </p>
                        <p className="mt-4 max-w-xs text-sm leading-6 text-[#5c5c5c]">Gold plate and silver plate for everyday wear, gifting, and the wedding guest edit.</p>
                        <p className="mt-4 text-sm leading-6 text-[#5c5c5c]">{store.address}</p>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[#c2185b]">Shop</p>
                        <div className="mt-4 grid gap-2.5 text-sm text-[#333]">
                            {navCategories.map((category) => (
                                <Link key={category.slug} href={`/products?category=${category.slug}`} className="w-fit hover:text-[#c2185b]">{category.name}</Link>
                            ))}
                            <Link href="/products?gender=women" className="w-fit hover:text-[#c2185b]">Women</Link>
                            <Link href="/products?gender=men" className="w-fit hover:text-[#c2185b]">Men</Link>
                            <Link href="/collection/under-999" className="w-fit hover:text-[#c2185b]">Offers</Link>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[#c2185b]">Help</p>
                        <div className="mt-4 grid gap-2.5 text-sm text-[#333]">
                            <Link href="/page/about" className="w-fit hover:text-[#c2185b]">About</Link>
                            <Link href="/page/care" className="w-fit hover:text-[#c2185b]">Jewellery care</Link>
                            <Link href="/page/shipping" className="w-fit hover:text-[#c2185b]">Shipping & returns</Link>
                            <Link href="/page/faqs" className="w-fit hover:text-[#c2185b]">FAQs</Link>
                            <Link href="/contact" className="w-fit hover:text-[#c2185b]">Contact</Link>
                            <Link href="/bulk-orders" className="w-fit hover:text-[#c2185b]">For boutiques</Link>
                            {whatsapp && <a href={`https://wa.me/${whatsapp}`} className="w-fit hover:text-[#c2185b]">WhatsApp</a>}
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[#c2185b]">Visit</p>
                        <p className="mt-4 text-sm leading-6 text-[#5c5c5c]">Monday to Saturday<br />10:30 to 6:30</p>
                        <a href={`tel:${store.phone}`} className="mt-4 block text-sm font-medium hover:text-[#c2185b]">{store.phone}</a>
                        <a href={`mailto:${store.email}`} className="mt-1 block text-sm text-[#c2185b]">{store.email}</a>
                    </div>
                </div>
                <div className="border-t border-[#f3d5e2]">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#8a8a8a] sm:flex-row md:px-6">
                        <p>{store.site_name} · Jaipur</p>
                        <p>Gold plate and silver plate. Not solid metal.</p>
                    </div>
                </div>
            </footer>
            {bag.count > 0 && (
                <div className="fixed inset-x-3 z-40 lg:hidden" style={{ bottom: 'calc(4.25rem + env(safe-area-inset-bottom))' }}>
                    <Link href="/checkout" className="flex items-center justify-between rounded-full bg-[#c2185b] px-4 py-3 text-sm text-white shadow-lg">
                        <span>{bag.count} in the bag · {money(bag.total)}</span>
                        <span>Checkout</span>
                    </Link>
                </div>
            )}
            <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#f3d5e2] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
                <Tab href="/" label="Home" />
                <Tab href="/products?gender=women" label="Women" />
                <Tab href="/products?gender=men" label="Men" />
                <Tab href="/cart" label="Bag" count={bag.count} />
                <Tab href={auth.user ? '/account' : '/login'} label="Account" />
            </nav>
        </div>
    );
}

function Promise({ icon, title, detail }: { icon: ReactNode; title: string; detail: string }) {
    return (
        <div className="flex flex-col items-center px-3 py-6 text-center md:py-8">
            <span className="grid size-11 place-items-center rounded-full bg-white text-[#c2185b] shadow-[0_6px_18px_rgba(194,24,91,0.08)]">{icon}</span>
            <span className="mt-3 text-sm font-semibold">{title}</span>
            <span className="mt-1 text-xs leading-5 text-[#6d5c52]">{detail}</span>
        </div>
    );
}

function Icon({ href, label, children, className = '' }: { href: string; label: string; children: ReactNode; className?: string }) {
    return (
        <Link href={href} aria-label={label} className={`relative grid size-10 place-items-center text-[#1a1a1a] ${className}`}>
            {children}
        </Link>
    );
}

function Chip({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link href={href} className="shrink-0 rounded-full bg-[#fff0f6] px-3 py-1.5 text-xs font-medium text-[#c2185b]">
            {children}
        </Link>
    );
}

function Tab({ href, label, count = 0 }: { href: string; label: string; count?: number }) {
    const url = usePage().url;
    const path = url.split('?')[0];
    const target = href.split('?')[0];
    const query = href.split('?')[1];
    const active = query ? url.includes(query) : path === target && !url.includes('gender=');

    return (
        <Link href={href} className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] ${active ? 'text-[#c2185b]' : 'text-[#666]'}`}>
            <span className="font-medium">{label}</span>
            {count > 0 && <span className="absolute top-1 right-[30%] grid min-w-4 place-items-center rounded-full bg-[#c2185b] px-1 text-[9px] text-white">{count}</span>}
        </Link>
    );
}

function Count({ value }: { value: number }) {
    return (
        <span className="absolute top-0.5 right-0.5 grid min-w-4 place-items-center rounded-full bg-[#c2185b] px-1 text-[10px] text-white">
            {value}
        </span>
    );
}

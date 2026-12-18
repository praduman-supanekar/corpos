import { Link, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ProductCard } from '@/components/store/product-card';
import { Seo } from '@/components/store/seo';
import type { ProductCard as Card } from '@/types/commerce';

type Banner = { title: string; subtitle: string | null; image: string | null; link: string | null; button_text: string | null };
type ShopCategory = { name: string; slug: string; image: string | null };
type Quote = { name: string; rating: number; body: string };

export default function Home({
    featured,
    newest,
    shopCategories,
    offers,
    quotes,
}: {
    banners: Banner[];
    coupons?: { code: string }[];
    featured: Card[];
    newest: Card[];
    shopCategories: ShopCategory[];
    promos: Banner[];
    offers: Card[];
    collections: unknown[];
    quotes: Quote[];
    festival?: unknown;
    reels?: unknown;
}) {
    const { store } = usePage().props;
    const loved = featured.length > 0 ? featured : newest;

    return (
        <div className="bg-white">
            <Seo title={store.seo.title} description={store.seo.description} path="/" />

            <Hero />

            {shopCategories.length > 0 && (
                <section className="mx-auto max-w-7xl px-3 py-6 md:px-6 md:py-8">
                    <div className="shelf overflow-x-auto">
                    <div className="mx-auto flex w-max min-w-full flex-nowrap items-start justify-center gap-4 px-1 md:gap-7">
                        {[
                            { name: 'Necklaces', slug: 'necklaces', image: '/images/catalog/leaf-collar.jpg' },
                            { name: 'Earrings', slug: 'earrings', image: '/images/catalog/courtyard-drops.jpg' },
                            { name: 'Rings', slug: 'rings', image: '/images/catalog/signet-stack.jpg' },
                            { name: 'Bracelets', slug: 'bracelets', image: '/images/catalog/paisley-bracelet.jpg' },
                            { name: 'Chains', slug: 'chains', image: '/images/catalog/ruby-drop.jpg' },
                            { name: 'Hoops', slug: 'hoops', image: '/images/catalog/twist-hoops.jpg' },
                            { name: 'Drops', slug: 'drops', image: '/images/catalog/blue-hearts.jpg' },
                            { name: 'Pendants', slug: 'pendants', image: '/images/catalog/heart-pendant.jpg' },
                        ].map((category) => (
                            <Link key={category.slug} href={`/products?category=${category.slug}`} className="group w-[5.5rem] shrink-0 text-center md:w-[6.75rem]">
                                <span className="mx-auto block size-[5.5rem] overflow-hidden rounded-full bg-[#f7f2f4] shadow-[0_10px_28px_rgba(194,24,91,0.14)] ring-4 ring-white md:size-[6.75rem]">
                                    {category.image && <img src={category.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />}
                                </span>
                                <span className="mt-3 block text-sm font-medium">{category.name}</span>
                            </Link>
                        ))}
                    </div>
                    </div>
                </section>
            )}

            <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-3 py-4 md:gap-4 md:px-6 md:py-6">
                <Link href="/products?gender=women" className="card-shine group relative flex min-h-44 items-end overflow-hidden rounded-2xl md:min-h-64 md:rounded-3xl">
                    <img src="/images/catalog/bead-choker.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <span className="hoop-float" aria-hidden="true"><i /><i /></span>
                    <span className="relative z-10 p-3 text-white md:p-6">
                        <span className="text-[10px] tracking-[0.2em] uppercase">Shop</span>
                        <span className="mt-1 block font-display text-3xl md:text-5xl">Women</span>
                    </span>
                </Link>
                <Link href="/products?gender=men" className="card-shine group relative flex min-h-44 items-end overflow-hidden rounded-2xl md:min-h-64 md:rounded-3xl">
                    <img src="/images/catalog/plain-band.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <span className="signet-spin" aria-hidden="true" />
                    <span className="relative z-10 p-3 text-white md:p-6">
                        <span className="text-[10px] tracking-[0.2em] uppercase">Shop</span>
                        <span className="mt-1 block font-display text-3xl md:text-5xl">Men</span>
                    </span>
                </Link>
            </section>

            <Ornament variant="chain" />
            <Rail title="Bestsellers" href="/products?sort=featured" products={loved} mark="live" />

            <section className="mx-auto max-w-7xl px-4 py-2 md:px-6">
                <Banner
                    image="/images/catalog/pearl-strand.jpg"
                    kicker="Wedding guest"
                    title="Pearl, crystal, and plate."
                    href="/collection/wedding-guest"
                    label="Shop the edit"
                />
            </section>

            <Rail title="New arrivals" href="/products?sort=newest" products={newest} mark="star" />
            <Ornament variant="stones" />

            <section className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 md:grid-cols-2 md:px-6">
                <div className="relative">
                    <img src="/images/catalog/signet-stack.jpg" alt="Gold plate ring stack" className="aspect-[5/4] w-full rounded-3xl bg-[#f7f2f4] object-cover" />
                    <span className="float-stone top-[14%] left-[8%]" aria-hidden="true" />
                    <span className="float-stone silver top-[22%] right-[10%] size-2.5" style={{ animationDelay: '0.7s' }} aria-hidden="true" />
                    <span className="float-stone bottom-[16%] left-[18%] size-2" style={{ animationDelay: '1.3s' }} aria-hidden="true" />
                </div>
                <div className="md:px-8">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#c2185b]">
                        <svg viewBox="0 0 24 24" className="sway size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                            <path d="M12 8c-2-4-7-3-7 0 3 0 5 2 7 4 2-2 4-4 7-4 0-3-5-4-7 0Z" />
                            <path d="M12 8v13M5 12h14" />
                        </svg>
                        Gift edit
                    </p>
                    <h2 className="mt-2 font-display text-4xl leading-none md:text-5xl">A little gold plate. A real gift.</h2>
                    <p className="mt-4 max-w-md text-sm leading-6 text-[#555]">Stacks, hoops, and pendants that arrive in a pouch. Ready for a birthday or a wedding guest.</p>
                    <Link href="/collection/under-999" className="mt-6 inline-block rounded-full bg-[#c2185b] px-6 py-3 text-sm text-white">Shop gifts</Link>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-4 md:px-6">
                <h2 className="text-lg font-semibold">Shop the look</h2>
                <div className="shelf mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto md:grid md:grid-cols-3">
                    <Look href="/collection/weekday-gold" image="/images/catalog/leaf-collar.jpg" name="Office" className="filigree w-[78%] shrink-0 snap-start md:w-auto" />
                    <Look href="/products?category=earrings" image="/images/catalog/slim-hoop.jpg" name="Everyday" className="filigree w-[78%] shrink-0 snap-start md:w-auto" />
                    <Look href="/collection/wedding-guest" image="/images/catalog/bead-choker.jpg" name="Evening" className="filigree w-[78%] shrink-0 snap-start md:w-auto" />
                </div>
            </section>

            {offers.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 py-6 md:px-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">On offer</h2>
                        <Link href="/collection/under-999" className="text-sm text-[#c2185b]">View all</Link>
                    </div>
                    <div className="mt-3 flex gap-2">
                        {['Up to 30% off', 'Code PLATE10', 'Under ₹999'].map((label, index) => (
                            <span key={label} className="offer-chip" style={{ animationDelay: `${index * 0.3}s` }}>{label}</span>
                        ))}
                    </div>
                    <div className="ticker-mask mt-4 overflow-hidden rounded-full bg-[#c2185b] py-2 text-xs font-medium tracking-wide text-white">
                        <div className="ticker">
                            {Array.from({ length: 2 }).map((_, copy) => (
                                <p key={copy} className="px-4">PLATE10 · 10% off orders above ₹1,499 · Gold plate from ₹799 · Silver plate from ₹699 · Free shipping above ₹1,499 · &nbsp;</p>
                            ))}
                        </div>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-4">
                        {offers.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-4 py-4 md:px-6">
                <div className="relative grid overflow-hidden rounded-3xl bg-[#2a1020] md:h-60 md:grid-cols-2">
                    <span className="drop-glint top-[12%] left-[18%]" />
                    <span className="drop-glint top-[28%] left-[62%]" style={{ animationDelay: '0.5s' }} />
                    <span className="drop-glint top-[46%] left-[34%]" style={{ animationDelay: '1s' }} />
                    <span className="drop-glint top-[18%] right-[12%]" style={{ animationDelay: '1.4s' }} />
                    <img src="/images/catalog/courtyard-drops.jpg" alt="Statement drops" className="h-44 max-h-44 min-h-0 w-full object-cover object-[center_40%] md:h-60 md:max-h-60" />
                    <div className="relative z-10 flex flex-col justify-center p-5 text-white md:p-8">
                        <span className="sale-badge inline-block w-fit rounded-full bg-[#c2185b] px-3 py-1 text-xs font-semibold">Up to 30% off</span>
                        <h2 className="mt-3 font-display text-4xl leading-none">The drop edit.</h2>
                        <Link href="/products?category=drops" className="mt-4 inline-block w-fit rounded-full bg-white px-6 py-3 text-sm font-medium text-[#c2185b]">Shop earrings</Link>
                    </div>
                </div>
            </section>

            <div className="hoop-pair" aria-hidden="true">
                <svg viewBox="0 0 24 40" fill="none">
                    <path d="M12 1.5v7" stroke="#c2185b" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="12" cy="24" r="9" stroke="#c9a45c" strokeWidth="2" />
                </svg>
                <svg viewBox="0 0 24 40" fill="none">
                    <path d="M12 1.5v7" stroke="#8d939c" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="12" cy="24" r="9" stroke="#b7bcc4" strokeWidth="2" />
                </svg>
            </div>
            <section className="mx-auto max-w-7xl px-4 py-6 md:px-6">
                <h2 className="text-lg font-semibold">As worn</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                    {['/images/catalog/hoop-still.jpg', '/images/catalog/moon-layer.jpg', '/images/catalog/pink-ring.jpg', '/images/catalog/paisley-bracelet.jpg'].map((src, index) => (
                        <img key={src} src={src} alt="" className="lift aspect-square w-full rounded-2xl object-cover" style={{ animationDelay: `${index * 0.4}s` }} />
                    ))}
                </div>
            </section>

            {quotes.length > 0 && (
                <section className="bg-[#fff7f9]">
                    <div className="mx-auto grid max-w-7xl items-stretch gap-4 px-4 py-10 md:grid-cols-3 md:px-6 md:py-14">
                        {quotes.map((quote) => (
                            <blockquote key={quote.name} className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-6 shadow-[0_10px_30px_rgba(194,24,91,0.06)]">
                                <span className="pointer-events-none absolute -top-4 right-3 font-display text-8xl text-[#f8d5e3]" aria-hidden="true">“</span>
                                <p className="relative text-sm tracking-[0.2em] text-[#c2185b]">{'★'.repeat(quote.rating)}</p>
                                <p className="mt-4 flex-1 text-[15px] leading-7 text-[#3a3a3a]">{quote.body}</p>
                                <footer className="mt-5 border-t border-[#f6d5e2] pt-4 text-sm font-medium">{quote.name}</footer>
                            </blockquote>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

const heroSlides = [
    {
        kicker: 'Jaipur',
        line: 'Gold plate · Silver plate',
        href: '/products',
        cta: 'Shop now',
        badge: 'Sale',
        frames: ['/images/catalog/slim-hoop.jpg', '/images/catalog/bead-choker.jpg', '/images/catalog/twist-hoops.jpg'],
        hero: '/images/catalog/moon-layer.jpg',
    },
    {
        kicker: 'Wedding guest',
        line: 'Pearls, crystal, plate',
        href: '/collection/wedding-guest',
        cta: 'Shop the edit',
        badge: 'New',
        frames: ['/images/catalog/temple-set.jpg', '/images/catalog/flower-necklace.jpg', '/images/catalog/spiral-drops.jpg'],
        hero: '/images/catalog/pearl-strand.jpg',
    },
    {
        kicker: 'For him',
        line: 'Bands and hoops',
        href: '/products?gender=men',
        cta: 'Shop men',
        badge: 'Men',
        frames: ['/images/catalog/plain-band.jpg', '/images/catalog/gold-bands.jpg', '/images/catalog/two-tone-hoops.jpg'],
        hero: '/images/catalog/plain-band.jpg',
    },
];

function Hero() {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused) {
            return;
        }
        const timer = window.setInterval(() => setIndex((current) => (current + 1) % heroSlides.length), 5600);
        return () => window.clearInterval(timer);
    }, [paused]);

    return (
        <section
            className="mx-auto max-w-7xl px-3 py-3 md:px-6 md:py-8"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="relative aspect-[3/4] md:aspect-auto md:min-h-[720px]">
                <Sparkle className="top-[8%] left-[6%] hidden size-4 md:block" delay="0s" />
                <Sparkle className="top-[18%] left-[42%] hidden size-3 text-[#e7b4c8] md:block" delay="0.8s" />
                <Sparkle className="top-[12%] right-[8%] size-3.5" delay="0.4s" />
                <Sparkle className="bottom-[18%] left-[8%] size-3" delay="1.3s" />
                <Sparkle className="right-[18%] bottom-[22%] hidden size-4 md:block" delay="1.8s" />
                {heroSlides.map((slide, itemIndex) => (
                    <div
                        key={slide.kicker}
                        className={`absolute inset-0 grid items-center gap-6 transition-opacity duration-700 ease-in-out md:grid-cols-12 ${itemIndex === index ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'}`}
                        aria-hidden={itemIndex !== index}
                    >
                        <div className="relative overflow-hidden rounded-3xl md:hidden">
                            <img src={slide.hero} alt="" className="aspect-[3/4] w-full object-cover" />
                            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                <span className="text-[11px] tracking-[0.28em] uppercase">{slide.kicker}</span>
                                <span className="word-shine-light mt-1 block font-display text-6xl leading-none">ZARI</span>
                                <Necklace light />
                                <span className="mt-2 block text-xs tracking-[0.16em] uppercase">{slide.line}</span>
                                <Link href={slide.href} className="mt-4 inline-block rounded-full bg-[#c2185b] px-5 py-2.5 text-sm text-white">{slide.cta}</Link>
                            </div>
                            <span className="sale-badge absolute top-4 right-4 grid size-14 place-items-center rounded-full bg-[#c2185b] text-[11px] font-semibold text-white uppercase">{slide.badge}</span>
                        </div>
                        <div className="hidden grid-cols-2 gap-3 md:col-span-4 md:grid">
                            <Frame src={slide.frames[0]} alt="" className={`hero-frame -rotate-2 ${itemIndex === index ? 'hero-rise' : ''}`} />
                            <Frame src={slide.frames[1]} alt="" className={`hero-frame mt-6 rotate-2 ${itemIndex === index ? 'hero-rise' : ''}`} />
                            <Frame src={slide.frames[2]} alt="" className={`hero-frame col-span-2 ${itemIndex === index ? 'hero-rise' : ''}`} />
                        </div>
                        <div className={`hidden text-center md:col-span-4 md:block ${itemIndex === index ? 'hero-rise' : ''}`}>
                            <p className="text-[11px] tracking-[0.35em] text-[#c2185b] uppercase">{slide.kicker}</p>
                            <h1 className="word-shine mt-2 font-display text-7xl leading-none tracking-wide md:text-8xl">ZARI</h1>
                            <Necklace />
                            <p className="mt-3 text-sm tracking-[0.22em] text-[#666] uppercase">{slide.line}</p>
                            <Link href={slide.href} className="mt-6 inline-block rounded-full bg-[#c2185b] px-8 py-3 text-sm font-medium text-white transition duration-300 hover:bg-[#a0144c]">{slide.cta}</Link>
                        </div>
                        <div className="relative hidden overflow-hidden rounded-3xl md:col-span-4 md:block">
                            <img src={slide.hero} alt="" className="aspect-[4/5] w-full object-cover" />
                            <span className={`sale-badge absolute top-4 right-4 grid size-16 place-items-center rounded-full bg-[#c2185b] text-center text-[11px] font-semibold tracking-wide text-white uppercase shadow-lg ${itemIndex === index ? '' : 'opacity-0'}`}>{slide.badge}</span>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 flex justify-center gap-2">
                {heroSlides.map((item, itemIndex) => (
                    <button
                        key={item.kicker}
                        type="button"
                        aria-label={item.kicker}
                        onClick={() => setIndex(itemIndex)}
                        className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ease-out ${itemIndex === index ? 'w-8 bg-[#c2185b]' : 'w-1.5 bg-[#f0c2d4]'}`}
                    />
                ))}
            </div>
        </section>
    );
}

function Necklace({ light = false }: { light?: boolean }) {
    const color = light ? 'text-white' : 'text-[#c2185b]';
    return (
        <span className={`mx-auto mt-1 flex w-28 flex-col items-center ${color}`} aria-hidden="true">
            <svg className="h-4 w-full" viewBox="0 0 112 16" fill="none">
                <path className="chain-draw" d="M4 2c26 14 78 14 104 0" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span className="pendant-swing -mt-1 flex flex-col items-center">
                <span className="h-3 w-px bg-current" />
                <span className="size-2.5 rotate-45 bg-current shadow-[0_0_10px_rgba(194,24,91,0.45)]" />
            </span>
        </span>
    );
}

function Ornament({ variant }: { variant: 'chain' | 'stones' }) {
    if (variant === 'stones') {
        return (
            <div className="flex items-center justify-center gap-3 py-1" aria-hidden="true">
                <i className="gem-twinkle size-2 rounded-full bg-[#c2185b]" />
                <i className="gem-twinkle size-3 rounded-full bg-[#e7c98a]" style={{ animationDelay: '0.4s' }} />
                <i className="gem-twinkle size-2 rounded-full bg-[#c5c8ce]" style={{ animationDelay: '0.8s' }} />
            </div>
        );
    }

    return (
        <div className="mx-auto flex max-w-sm items-start justify-center px-6" aria-hidden="true">
            <span className="mt-3 h-px flex-1 bg-gradient-to-r from-transparent to-[#e7b4c8]" />
            <span className="pendant-swing flex flex-col items-center text-[#c2185b]">
                <span className="h-5 w-px bg-current" />
                <span className="size-3 rotate-45 bg-current shadow-[0_0_12px_rgba(194,24,91,0.55)]" />
            </span>
            <span className="mt-3 h-px flex-1 bg-gradient-to-l from-transparent to-[#e7b4c8]" />
        </div>
    );
}

function Sparkle({ className, delay }: { className: string; delay: string }) {
    return (
        <svg className={`gem-twinkle pointer-events-none absolute text-[#c2185b] ${className}`} style={{ animationDelay: delay }} viewBox="0 0 24 24" aria-hidden>
            <path fill="currentColor" d="M12 0 13.8 8.4 22 12l-8.2 1.8L12 24l-1.8-10.2L2 12l8.2-3.6z" />
        </svg>
    );
}

function Frame({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
    return <img src={src} alt={alt} className={`aspect-[4/5] w-full rounded-2xl object-cover shadow-md ${className}`} />;
}

function Look({ href, image, name, className = '' }: { href: string; image: string; name: string; className?: string }) {
    return (
        <Link href={href} className={`group relative block overflow-hidden rounded-2xl ${className}`}>
            <img src={image} alt="" className="aspect-[3/4] w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-sm font-medium text-white">{name}</span>
        </Link>
    );
}

function StringLights() {
    const count = 12;
    const width = 1200;
    const segment = width / count;
    let wire = 'M0 14';
    for (let index = 0; index < count; index += 1) {
        const end = (index + 1) * segment;
        const control = index * segment + segment / 2;
        wire += ` Q ${control} 54 ${end} 14`;
    }

    return (
        <span className="string-lights" aria-hidden="true">
            <svg viewBox={`0 0 ${width} 70`} preserveAspectRatio="none">
                <path d={wire} fill="none" stroke="#4a301c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            {Array.from({ length: count }, (_, index) => (
                <i
                    key={index}
                    className={index % 3 === 1 ? 'rose' : index % 3 === 2 ? 'ice' : ''}
                    style={{ left: `${((index + 0.5) / count) * 100}%`, animationDelay: `${(index % 4) * 0.32}s` }}
                />
            ))}
        </span>
    );
}

function Banner({ image, kicker, title, href, label }: { image: string; kicker: string; title: string; href: string; label: string }) {
    return (
        <Link href={href} className="relative flex min-h-56 items-end overflow-hidden rounded-3xl md:min-h-72">
            <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <StringLights />
            <span className="absolute inset-0 bg-gradient-to-t from-[#2a1020]/75 to-transparent md:bg-gradient-to-r" />
            <span className="relative p-5 text-white md:p-8">
                <span className="text-xs tracking-[0.2em] uppercase">{kicker}</span>
                <span className="mt-2 block font-display text-4xl md:text-5xl">{title}</span>
                <span className="mt-4 inline-block rounded-full bg-[#c2185b] px-5 py-2 text-sm">{label}</span>
            </span>
        </Link>
    );
}

function Rail({ title, href, products, mark }: { title: string; href: string; products: Card[]; mark?: 'live' | 'star' }) {
    const scroller = useRef<HTMLDivElement>(null);
    if (products.length === 0) {
        return null;
    }
    const move = (direction: number) => scroller.current?.scrollBy({ left: direction * 280, behavior: 'smooth' });

    return (
        <section className="mx-auto max-w-7xl px-4 py-6 md:px-6">
            <div className="flex items-end justify-between">
                <div>
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                        {mark === 'live' && <span className="live-dot" aria-hidden="true" />}
                        {mark === 'star' && (
                            <svg className="gem-twinkle size-4 text-[#c2185b]" viewBox="0 0 24 24" aria-hidden="true">
                                <path fill="currentColor" d="M12 0 13.8 8.4 22 12l-8.2 1.8L12 24l-1.8-10.2L2 12l8.2-3.6z" />
                            </svg>
                        )}
                        {title}
                    </h2>
                    {mark === 'live' && <span className="gold-rule" aria-hidden="true" />}
                </div>
                <div className="flex items-center gap-2">
                    <Link href={href} className="mr-2 text-sm text-[#c2185b]">View all</Link>
                    <button type="button" aria-label="Previous" className="grid size-8 place-items-center rounded-full border border-[#f0c2d4] text-[#c2185b]" onClick={() => move(-1)}><ChevronLeft className="size-4" /></button>
                    <button type="button" aria-label="Next" className="grid size-8 place-items-center rounded-full border border-[#f0c2d4] text-[#c2185b]" onClick={() => move(1)}><ChevronRight className="size-4" /></button>
                </div>
            </div>
            <div ref={scroller} className="shelf mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                {products.map((product) => (
                    <div key={title + product.id} className="w-[68vw] max-w-[230px] shrink-0 snap-start md:w-[230px]">
                        <ProductCard product={product} />
                    </div>
                ))}
            </div>
        </section>
    );
}

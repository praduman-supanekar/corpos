import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

const links = [
    { href: '/page/about', label: 'About' },
    { href: '/page/shipping', label: 'Shipping & returns' },
    { href: '/page/faqs', label: 'FAQs' },
    { href: '/page/support', label: 'Support' },
    { href: '/contact', label: 'Contact' },
    { href: '/bulk-orders', label: 'For shops' },
];

export function HelpFrame({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
    const path = usePage().url.split('?')[0];

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
            <p className="text-sm text-[#5c6570]">
                <Link href="/" className="hover:text-[#1c1714]">Home</Link>
                <span className="px-1.5">/</span>
                Help
            </p>
            <div className="mt-6 grid items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
                <nav className="flex gap-2 overflow-x-auto lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:flex-col lg:gap-1 lg:self-start lg:overflow-y-auto">
                    {links.map((link) => {
                        const current = path === link.href;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={current ? 'page' : undefined}
                                className={`shrink-0 rounded-full px-3 py-1.5 text-sm lg:rounded-lg ${current ? 'bg-[#1c1714] text-white' : 'text-[#2a3038] hover:bg-white'}`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="min-w-0">
                    <h1 className="text-3xl font-semibold tracking-tight text-[#1c1714]">{title}</h1>
                    {intro && <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#3c4450]">{intro}</p>}
                    <div className="mt-6">{children}</div>
                </div>
            </div>
        </div>
    );
}

export function ShopFacts() {
    const { store } = usePage().props;

    return (
        <dl className="mb-8 grid gap-3 sm:grid-cols-2">
            <Fact label="Shop" value={store.address} />
            <Fact label="Hours" value="Monday to Saturday, 10:30–6:30. Sunday the bench is closed." />
            <Fact label="Phone" value={store.phone} />
            <Fact label="Email" value={store.email} />
        </dl>
    );
}

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl bg-white px-4 py-3">
            <dt className="text-xs text-[#5c6570]">{label}</dt>
            <dd className="mt-1 text-sm font-medium text-[#1c1714]">{value}</dd>
        </div>
    );
}

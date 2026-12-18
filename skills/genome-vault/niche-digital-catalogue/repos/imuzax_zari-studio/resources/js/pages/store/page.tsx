import { usePage } from '@inertiajs/react';
import { HelpFrame, ShopFacts } from '@/components/store/help-frame';
import { useMoney } from '@/components/store/money';
import { Seo } from '@/components/store/seo';

type Page = {
    title: string;
    slug: string;
    type: string;
    content: string;
    meta_title: string | null;
    meta_description: string | null;
    meta_keywords: string | null;
    date: string | null;
};

const intros: Record<string, string> = {
    about: 'The Sitapura bench, and what the plate actually is.',
    care: 'Microns, rhodium, and what not to do to the plate.',
    shipping: 'When a parcel leaves Jaipur, what it costs, and what can come back.',
    faqs: 'Plate, hallmarks, delivery, and the 7-day return.',
    support: 'An order, a finish, or a piece that arrived wrong.',
};

export default function PageShow({ page }: { page: Page }) {
    const path = page.type === 'post' ? `/blog/${page.slug}` : `/page/${page.slug}`;
    const help = page.type === 'page';

    if (!help) {
        return (
            <article className="mx-auto max-w-2xl px-4 py-12">
                <Seo title={page.meta_title || page.title} description={page.meta_description} keywords={page.meta_keywords} path={path} type="article" />
                {page.date && <p className="text-xs text-[#5c6570]">{page.date}</p>}
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">{page.title}</h1>
                <div className="help-copy mt-6" dangerouslySetInnerHTML={{ __html: page.content }} />
            </article>
        );
    }

    return (
        <HelpFrame title={page.title} intro={intros[page.slug]}>
            <Seo title={page.meta_title || page.title} description={page.meta_description} keywords={page.meta_keywords} path={path} />
            {(page.slug === 'about' || page.slug === 'support') && <ShopFacts />}
            {page.slug === 'shipping' && <ShippingFacts />}
            <div className="help-copy" dangerouslySetInnerHTML={{ __html: page.content }} />
        </HelpFrame>
    );
}

function ShippingFacts() {
    const { store } = usePage().props;
    const money = useMoney();

    return (
        <dl className="mb-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white px-4 py-3">
                <dt className="text-xs text-[#5c6570]">Under {money(store.free_shipping_over)}</dt>
                <dd className="mt-1 text-sm font-medium">{money(store.shipping_flat)} shipping</dd>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3">
                <dt className="text-xs text-[#5c6570]">Orders of {money(store.free_shipping_over)}+</dt>
                <dd className="mt-1 text-sm font-medium">Free shipping</dd>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3">
                <dt className="text-xs text-[#5c6570]">Returnable pieces</dt>
                <dd className="mt-1 text-sm font-medium">30 days, unused</dd>
            </div>
        </dl>
    );
}

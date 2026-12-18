import { Head, usePage } from '@inertiajs/react';

type SeoProps = {
    title?: string | null;
    description?: string | null;
    keywords?: string | null;
    image?: string | null;
    path?: string;
    type?: string;
    jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

export function Seo({ title, description, keywords, image, path = '/', type = 'website', jsonLd }: SeoProps) {
    const { store } = usePage().props;
    const pageTitle = title || store.seo.title || store.site_name;
    const pageDescription = description || store.seo.description;
    const pageImage = image || store.seo.image || undefined;
    const origin = typeof window === 'undefined' ? '' : window.location.origin;
    const canonical = `${origin}${path.split('?')[0]}`;

    return (
        <Head title={pageTitle}>
            {pageDescription && <meta name="description" content={pageDescription} />}
            {(keywords || store.seo.keywords) && <meta name="keywords" content={keywords || store.seo.keywords} />}
            {canonical && <link rel="canonical" href={canonical} />}
            <meta property="og:title" content={pageTitle} />
            <meta property="og:description" content={pageDescription} />
            <meta property="og:type" content={type} />
            {canonical && <meta property="og:url" content={canonical} />}
            {pageImage && <meta property="og:image" content={pageImage} />}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={pageTitle} />
            <meta name="twitter:description" content={pageDescription} />
            {pageImage && <meta name="twitter:image" content={pageImage} />}
            {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
        </Head>
    );
}

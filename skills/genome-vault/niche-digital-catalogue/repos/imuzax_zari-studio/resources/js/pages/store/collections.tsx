import { Link } from '@inertiajs/react';
import { Seo } from '@/components/store/seo';

type Collection = { name: string; slug: string; type: string; description: string | null; image: string | null };

export default function Collections({ collections }: { collections: Collection[] }) {
    return (
        <div className="mx-auto max-w-7xl px-3 py-8 md:px-6 md:py-12">
            <Seo title="Collections" description="Gold plate and silver plate edits from Zari Studio." path="/collections" />
            <p className="text-[11px] tracking-[0.22em] text-[#c2185b] uppercase">The house</p>
            <h1 className="mt-2 font-display text-4xl md:text-5xl">Collections</h1>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
                {collections.map((collection) => (
                    <Link key={collection.slug} href={`/collection/${collection.slug}`} className="group relative min-h-72 overflow-hidden rounded-3xl bg-[#2a1020] md:min-h-80">
                        {collection.image && <img src={collection.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                        <span className="absolute inset-0 bg-gradient-to-t from-[#2a1020]/80 via-[#2a1020]/20 to-transparent" />
                        <span className="relative flex h-full min-h-72 flex-col justify-end p-6 text-white md:min-h-80">
                            <span className="text-[11px] tracking-[0.2em] text-[#f6c1d4] uppercase">{collection.type}</span>
                            <span className="mt-2 font-display text-4xl">{collection.name}</span>
                            {collection.description && <span className="mt-2 max-w-sm text-sm leading-6 text-white/85">{collection.description}</span>}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

import { ProductCard } from '@/components/store/product-card';
import { Seo } from '@/components/store/seo';
import type { ProductCard as Card } from '@/types/commerce';

type Collection = {
    name: string;
    slug: string;
    type: string;
    description: string | null;
    image: string | null;
    banner: string | null;
    meta_title: string | null;
    meta_description: string | null;
    meta_keywords: string | null;
};

export default function CollectionShow({ collection, products }: { collection: Collection; products: Card[] }) {
    const photo = collection.banner || collection.image;

    return (
        <div className="bg-white">
            <Seo
                title={collection.meta_title || collection.name}
                description={collection.meta_description || collection.description}
                keywords={collection.meta_keywords}
                image={photo}
                path={`/collection/${collection.slug}`}
            />
            <section className="px-3 pt-3 md:px-6 md:pt-6">
                <div className="relative mx-auto flex min-h-[22rem] max-w-7xl items-end overflow-hidden rounded-3xl bg-[#2a1020] md:min-h-[28rem]">
                    {photo && <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2a1020]/85 via-[#2a1020]/25 to-[#2a1020]/10 md:bg-gradient-to-r md:from-[#2a1020]/80 md:via-[#2a1020]/35 md:to-transparent" />
                    <div className="relative max-w-xl p-6 text-white md:p-12">
                        <p className="text-[11px] tracking-[0.24em] text-[#f6c1d4] uppercase">{collection.type}</p>
                        <h1 className="mt-2 font-display text-5xl leading-none md:text-6xl">{collection.name}</h1>
                        {collection.description && <p className="mt-4 max-w-md text-sm leading-6 text-white/85">{collection.description}</p>}
                        <p className="mt-5 text-xs tracking-[0.16em] text-white/70 uppercase">{products.length} {products.length === 1 ? 'piece' : 'pieces'}</p>
                    </div>
                </div>
            </section>
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 gap-y-6 px-3 py-8 md:grid-cols-4 md:gap-x-4 md:gap-y-10 md:px-6 md:py-12">
                {products.length === 0 ? (
                    <p className="col-span-full py-16 text-center font-display text-3xl text-[#1a1a1a]">Nothing in this edit yet.</p>
                ) : (
                    products.map((product) => <ProductCard key={product.id} product={product} />)
                )}
            </div>
        </div>
    );
}

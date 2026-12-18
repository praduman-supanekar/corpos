import { ProductCard } from '@/components/store/product-card';
import { Seo } from '@/components/store/seo';
import type { ProductCard as Card } from '@/types/commerce';

export default function Wishlist({ products }: { products: Card[] }) {
    return (
        <div className="mx-auto max-w-6xl px-4 py-10">
            <Seo title="Wishlist" path="/wishlist" />
            <h1 className="font-display text-4xl">Saved for later</h1>
            {products.length === 0 ? (
                <p className="mt-6 text-sm">Nothing saved yet. Tap the heart on anything you want to come back to.</p>
            ) : (
                <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                    {products.map((product) => <ProductCard key={product.id} product={product} />)}
                </div>
            )}
        </div>
    );
}

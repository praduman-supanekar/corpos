import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Collection = { id: number; name: string; type: string; is_featured: boolean; products_count: number };
type Product = { id: number; name: string };

export default function Collections({ collections, products }: { collections: Collection[]; products: Product[] }) {
    const form = useForm({
        name: '',
        type: 'festival',
        description: '',
        is_active: true,
        is_featured: true,
        product_ids: [] as number[],
        meta_title: '',
        meta_description: '',
        meta_keywords: '',
        image: null as File | null,
    });

    const toggle = (id: number) => {
        form.setData('product_ids', form.data.product_ids.includes(id)
            ? form.data.product_ids.filter((item) => item !== id)
            : [...form.data.product_ids, id]);
    };

    return (
        <AdminPage title="Collections">
            <form className="grid max-w-2xl gap-3" onSubmit={(event) => { event.preventDefault(); form.post('/admin/collections', { forceFormData: true, onSuccess: () => form.reset() }); }}>
                <Field label="Name"><input className={inputClass} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} /></Field>
                <Field label="Type">
                    <select className={inputClass} value={form.data.type} onChange={(event) => form.setData('type', event.target.value)}>
                        <option value="festival">Festival</option>
                        <option value="seasonal">Seasonal</option>
                        <option value="curated">Curated</option>
                    </select>
                </Field>
                <Field label="Description"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field>
                <div className="grid max-h-48 gap-1 overflow-auto rounded-md border p-3 text-sm">
                    {products.map((product) => (
                        <label key={product.id}><input type="checkbox" checked={form.data.product_ids.includes(product.id)} onChange={() => toggle(product.id)} /> {product.name}</label>
                    ))}
                </div>
                <label className="text-sm"><input type="checkbox" checked={form.data.is_featured} onChange={(event) => form.setData('is_featured', event.target.checked)} /> Show on homepage</label>
                <label className="text-sm"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
                <input type="file" onChange={(event) => form.setData('image', event.target.files?.[0] ?? null)} />
                <Button type="submit" className="w-fit">Save collection</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {collections.map((collection) => (
                    <div key={collection.id} className="flex justify-between px-4 py-3 text-sm">
                        <span>{collection.name} · {collection.type} · {collection.products_count}</span>
                        <button type="button" className="text-destructive" onClick={() => router.delete(`/admin/collections/${collection.id}`)}>Delete</button>
                    </div>
                ))}
            </div>
        </AdminPage>
    );
}

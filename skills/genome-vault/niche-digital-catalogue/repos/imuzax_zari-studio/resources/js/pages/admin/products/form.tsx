import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import type { VariantOption } from '@/types/commerce';

type Image = { id: number; url: string | null; alt: string; is_primary: boolean };
type Product = {
    id: number;
    category_id: number;
    brand_id: number | null;
    name: string;
    slug: string;
    sku: string | null;
    short_description: string | null;
    description: string | null;
    price: string;
    compare_price: string | null;
    stock: number;
    track_stock: boolean;
    low_stock_threshold: number;
    is_active: boolean;
    is_featured: boolean;
    is_returnable: boolean;
    gender: string;
    meta_title: string | null;
    meta_description: string | null;
    meta_keywords: string | null;
    variants: VariantOption[];
    images: Image[];
};

type Option = { id: number; name: string };

export default function ProductForm({
    product,
    categories,
    brands,
}: {
    product: Product | null;
    categories: Option[];
    brands: Option[];
}) {
    const form = useForm({
        category_id: product?.category_id ?? categories[0]?.id ?? '',
        brand_id: product?.brand_id ?? '',
        name: product?.name ?? '',
        slug: product?.slug ?? '',
        sku: product?.sku ?? '',
        short_description: product?.short_description ?? '',
        description: product?.description ?? '',
        price: product?.price ?? '',
        compare_price: product?.compare_price ?? '',
        stock: product?.stock ?? 0,
        track_stock: product?.track_stock ?? true,
        low_stock_threshold: product?.low_stock_threshold ?? 5,
        is_active: product?.is_active ?? true,
        is_featured: product?.is_featured ?? false,
        is_returnable: product?.is_returnable ?? true,
        gender: product?.gender ?? 'women',
        meta_title: product?.meta_title ?? '',
        meta_description: product?.meta_description ?? '',
        meta_keywords: product?.meta_keywords ?? '',
        variants: (product?.variants ?? []).map((variant) => ({
            id: variant.id as number | undefined,
            sku: variant.sku ?? '',
            size: variant.size ?? '',
            color: variant.color ?? '',
            color_hex: variant.color_hex ?? '',
            price: variant.price ?? '',
            stock: String(variant.stock),
            is_active: variant.is_active,
        })),
        images: [] as File[],
        remove_image_ids: [] as number[],
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { forceFormData: true };
        if (product) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(`/admin/products/${product.id}`, options);
            return;
        }
        form.post('/admin/products', options);
    };

    return (
        <AdminPage title={product ? `Edit ${product.name}` : 'New product'}>
            <form onSubmit={submit} className="grid max-w-4xl gap-5">
                <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Name" error={form.errors.name}><input className={inputClass} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} /></Field>
                    <Field label="Slug" error={form.errors.slug}><input className={inputClass} value={form.data.slug} onChange={(event) => form.setData('slug', event.target.value)} placeholder="Auto from name" /></Field>
                    <Field label="Category">
                        <select className={inputClass} value={form.data.category_id} onChange={(event) => form.setData('category_id', Number(event.target.value))}>
                            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </select>
                    </Field>
                    <Field label="Who it is for">
                        <select className={inputClass} value={form.data.gender} onChange={(event) => form.setData('gender', event.target.value)}>
                            <option value="women">Women</option>
                            <option value="men">Men</option>
                            <option value="unisex">Women and men</option>
                        </select>
                    </Field>
                    <Field label="Brand">
                        <select className={inputClass} value={form.data.brand_id ?? ''} onChange={(event) => form.setData('brand_id', event.target.value ? Number(event.target.value) : '')}>
                            <option value="">None</option>
                            {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                        </select>
                    </Field>
                    <Field label="SKU"><input className={inputClass} value={form.data.sku} onChange={(event) => form.setData('sku', event.target.value)} /></Field>
                    <Field label="Price"><input className={inputClass} value={form.data.price} onChange={(event) => form.setData('price', event.target.value)} /></Field>
                    <Field label="Compare price"><input className={inputClass} value={form.data.compare_price ?? ''} onChange={(event) => form.setData('compare_price', event.target.value)} /></Field>
                    <Field label="Stock (used when there are no variants)"><input className={inputClass} type="number" value={form.data.stock} onChange={(event) => form.setData('stock', Number(event.target.value))} /></Field>
                    <Field label="Low stock threshold"><input className={inputClass} type="number" value={form.data.low_stock_threshold} onChange={(event) => form.setData('low_stock_threshold', Number(event.target.value))} /></Field>
                </div>
                <Field label="Short description"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.short_description ?? ''} onChange={(event) => form.setData('short_description', event.target.value)} /></Field>
                <Field label="Description"><textarea className={`${inputClass} min-h-40 py-2`} value={form.data.description ?? ''} onChange={(event) => form.setData('description', event.target.value)} /></Field>
                <div className="flex flex-wrap gap-4 text-sm">
                    <label><input type="checkbox" checked={form.data.track_stock} onChange={(event) => form.setData('track_stock', event.target.checked)} /> Track stock</label>
                    <label><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
                    <label><input type="checkbox" checked={form.data.is_featured} onChange={(event) => form.setData('is_featured', event.target.checked)} /> Featured</label>
                    <label><input type="checkbox" checked={form.data.is_returnable} onChange={(event) => form.setData('is_returnable', event.target.checked)} /> Returnable</label>
                </div>
                <div className="grid gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="font-medium">Variants</h2>
                        <Button type="button" variant="outline" onClick={() => form.setData('variants', [...form.data.variants, { id: undefined, sku: '', size: '', color: '', color_hex: '', price: '', stock: '0', is_active: true }])}>Add variant</Button>
                    </div>
                    {form.data.variants.map((variant, index) => (
                        <div key={variant.id ?? index} className="grid gap-2 rounded-lg border p-3 md:grid-cols-6">
                            <input className={inputClass} placeholder="Size" value={variant.size} onChange={(event) => updateVariant(index, 'size', event.target.value)} />
                            <input className={inputClass} placeholder="Colour" value={variant.color} onChange={(event) => updateVariant(index, 'color', event.target.value)} />
                            <input className={inputClass} placeholder="#hex" value={variant.color_hex} onChange={(event) => updateVariant(index, 'color_hex', event.target.value)} />
                            <input className={inputClass} placeholder="SKU" value={variant.sku} onChange={(event) => updateVariant(index, 'sku', event.target.value)} />
                            <input className={inputClass} placeholder="Price" value={variant.price} onChange={(event) => updateVariant(index, 'price', event.target.value)} />
                            <input className={inputClass} placeholder="Stock" value={variant.stock} onChange={(event) => updateVariant(index, 'stock', event.target.value)} />
                            <button type="button" className="text-left text-xs text-destructive" onClick={() => form.setData('variants', form.data.variants.filter((_, item) => item !== index))}>Remove</button>
                        </div>
                    ))}
                </div>
                <div>
                    <h2 className="font-medium">Images</h2>
                    <div className="mt-2 flex flex-wrap gap-3">
                        {product?.images.filter((image) => !form.data.remove_image_ids.includes(image.id)).map((image) => (
                            <button type="button" key={image.id} className="relative" onClick={() => form.setData('remove_image_ids', [...form.data.remove_image_ids, image.id])}>
                                {image.url && <img src={image.url} alt={image.alt} className="size-20 object-cover" />}
                                <span className="absolute inset-0 grid place-items-center bg-black/50 text-xs text-white opacity-0 hover:opacity-100">Remove</span>
                            </button>
                        ))}
                    </div>
                    <input className="mt-3 text-sm" type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={(event) => form.setData('images', Array.from(event.target.files ?? []))} />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                    <Field label="Meta title"><input className={inputClass} value={form.data.meta_title} onChange={(event) => form.setData('meta_title', event.target.value)} /></Field>
                    <Field label="Meta keywords"><input className={inputClass} value={form.data.meta_keywords} onChange={(event) => form.setData('meta_keywords', event.target.value)} /></Field>
                    <Field label="Meta description"><textarea className={`${inputClass} min-h-20 py-2 md:col-span-2`} value={form.data.meta_description} onChange={(event) => form.setData('meta_description', event.target.value)} /></Field>
                </div>
                <Button disabled={form.processing} type="submit">{product ? 'Save product' : 'Create product'}</Button>
            </form>
        </AdminPage>
    );

    function updateVariant(index: number, key: 'size' | 'color' | 'color_hex' | 'sku' | 'price' | 'stock', value: string) {
        const variants = form.data.variants.map((variant, item) => item === index ? { ...variant, [key]: value } : variant);
        form.setData('variants', variants);
    }
}

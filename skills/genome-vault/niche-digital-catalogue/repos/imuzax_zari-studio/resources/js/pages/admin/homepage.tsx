import { useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Home = {
    featured_title: string;
    featured_subtitle: string;
    collections_title: string;
    spotlight_title: string;
    reels_title: string;
    offer_title: string;
    bulk_title: string;
    bulk_copy: string;
    featured_product_ids: number[];
    spotlight_brand_id: number | null;
    festival_enabled: boolean;
    festival_title: string;
    festival_subtitle: string;
    festival_effects: string[];
    festival_collection_id: number | null;
};
type Option = { id: number; name: string };

const festivalEffects = [
    { id: 'lights', label: 'Growing lights' },
    { id: 'diyas', label: 'Festival diyas' },
    { id: 'sparkle', label: 'Sparkle' },
    { id: 'petals', label: 'Falling petals' },
    { id: 'shimmer', label: 'Gold shimmer' },
];

export default function Homepage({ home, products, brands, collections }: { home: Home; products: Option[]; brands: Option[]; collections: Option[] }) {
    const form = useForm({
        ...home,
        featured_product_ids: home.featured_product_ids ?? [],
        spotlight_brand_id: home.spotlight_brand_id ?? '',
        festival_enabled: Boolean(home.festival_enabled),
        festival_title: home.festival_title ?? 'Festival edit',
        festival_subtitle: home.festival_subtitle ?? '',
        festival_effects: home.festival_effects ?? [],
        festival_collection_id: home.festival_collection_id ?? '',
    });

    const toggle = (id: number) => {
        const ids = form.data.featured_product_ids.includes(id)
            ? form.data.featured_product_ids.filter((item) => item !== id)
            : [...form.data.featured_product_ids, id];
        form.setData('featured_product_ids', ids);
    };

    return (
        <AdminPage title="Homepage">
            <form className="grid max-w-2xl gap-3" onSubmit={(event) => {
                    event.preventDefault();
                    form.transform((data) => ({
                        ...data,
                        spotlight_brand_id: data.spotlight_brand_id || null,
                        festival_collection_id: data.festival_collection_id || null,
                    }));
                    form.put('/admin/homepage');
                }}>
                {(['featured_title', 'collections_title', 'spotlight_title', 'reels_title', 'offer_title', 'bulk_title'] as const).map((key) => (
                    <Field key={key} label={key.replaceAll('_', ' ')}>
                        <input className={inputClass} value={form.data[key]} onChange={(event) => form.setData(key, event.target.value)} />
                    </Field>
                ))}
                <Field label="Featured subtitle"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.featured_subtitle} onChange={(event) => form.setData('featured_subtitle', event.target.value)} /></Field>
                <Field label="Bulk copy"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.bulk_copy} onChange={(event) => form.setData('bulk_copy', event.target.value)} /></Field>
                <Field label="Spotlight brand">
                    <select className={inputClass} value={form.data.spotlight_brand_id ?? ''} onChange={(event) => form.setData('spotlight_brand_id', event.target.value ? Number(event.target.value) : '')}>
                        <option value="">Automatic</option>
                        {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                    </select>
                </Field>
                <label className="text-sm"><input type="checkbox" checked={form.data.festival_enabled} onChange={(event) => form.setData('festival_enabled', event.target.checked)} /> Show festival section</label>
                <Field label="Festival title"><input className={inputClass} value={form.data.festival_title} onChange={(event) => form.setData('festival_title', event.target.value)} /></Field>
                <Field label="Festival subtitle"><input className={inputClass} value={form.data.festival_subtitle} onChange={(event) => form.setData('festival_subtitle', event.target.value)} /></Field>
                <Field label="Festival collection">
                    <select className={inputClass} value={form.data.festival_collection_id ?? ''} onChange={(event) => form.setData('festival_collection_id', event.target.value ? Number(event.target.value) : '')}>
                        <option value="">Festive edit</option>
                        {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
                    </select>
                </Field>
                <fieldset className="grid gap-2 text-sm">
                    <legend>Festival effects</legend>
                    {festivalEffects.map((effect) => (
                        <label key={effect.id}>
                            <input
                                type="checkbox"
                                checked={form.data.festival_effects.includes(effect.id)}
                                onChange={() => {
                                    const current = form.data.festival_effects;
                                    form.setData('festival_effects', current.includes(effect.id) ? current.filter((item) => item !== effect.id) : [...current, effect.id]);
                                }}
                            /> {effect.label}
                        </label>
                    ))}
                </fieldset>
                <div className="grid max-h-56 gap-1 overflow-auto rounded-md border p-3 text-sm">
                    {products.map((product) => (
                        <label key={product.id}><input type="checkbox" checked={form.data.featured_product_ids.includes(product.id)} onChange={() => toggle(product.id)} /> {product.name}</label>
                    ))}
                </div>
                <Button type="submit">Save homepage</Button>
            </form>
        </AdminPage>
    );
}

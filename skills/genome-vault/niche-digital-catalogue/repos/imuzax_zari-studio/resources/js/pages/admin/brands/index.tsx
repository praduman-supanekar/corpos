import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Brand = { id: number; name: string; description: string | null; website: string | null; is_featured: boolean; products_count: number; logo_url: string | null };

export default function Brands({ brands }: { brands: Brand[] }) {
    const form = useForm({ name: '', description: '', website: '', is_active: true, is_featured: false, logo: null as File | null, meta_title: '', meta_description: '' });

    return (
        <AdminPage title="Brands">
            <form className="grid max-w-xl gap-3" onSubmit={(event) => { event.preventDefault(); form.post('/admin/brands', { forceFormData: true, onSuccess: () => form.reset() }); }}>
                <Field label="Name"><input className={inputClass} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} /></Field>
                <Field label="Description"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field>
                <Field label="Website"><input className={inputClass} value={form.data.website} onChange={(event) => form.setData('website', event.target.value)} /></Field>
                <input type="file" accept="image/*" onChange={(event) => form.setData('logo', event.target.files?.[0] ?? null)} />
                <label className="text-sm"><input type="checkbox" checked={form.data.is_featured} onChange={(event) => form.setData('is_featured', event.target.checked)} /> Spotlight</label>
                <label className="text-sm"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
                <Button type="submit" className="w-fit">Add brand</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {brands.map((brand) => (
                    <div key={brand.id} className="flex items-center justify-between px-4 py-3 text-sm">
                        <span>{brand.name}</span>
                        <button type="button" className="text-destructive" onClick={() => router.delete(`/admin/brands/${brand.id}`)}>Delete</button>
                    </div>
                ))}
            </div>
        </AdminPage>
    );
}

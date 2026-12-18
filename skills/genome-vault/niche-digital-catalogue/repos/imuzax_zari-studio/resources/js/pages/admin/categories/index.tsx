import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Category = {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    products_count: number;
    meta_title: string | null;
    meta_description: string | null;
    meta_keywords: string | null;
};

export default function Categories({ categories }: { categories: Category[] }) {
    const form = useForm({ name: '', description: '', sort_order: 0, is_active: true, meta_title: '', meta_description: '', meta_keywords: '', image: null as File | null });

    return (
        <AdminPage title="Categories">
            <form className="grid max-w-xl gap-3" onSubmit={(event) => { event.preventDefault(); form.post('/admin/categories', { forceFormData: true, onSuccess: () => form.reset() }); }}>
                <Field label="Name"><input className={inputClass} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} /></Field>
                <Field label="Description"><textarea className={`${inputClass} min-h-20 py-2`} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field>
                <Field label="Meta title"><input className={inputClass} value={form.data.meta_title} onChange={(event) => form.setData('meta_title', event.target.value)} /></Field>
                <Field label="Meta description"><input className={inputClass} value={form.data.meta_description} onChange={(event) => form.setData('meta_description', event.target.value)} /></Field>
                <input type="file" accept="image/*" onChange={(event) => form.setData('image', event.target.files?.[0] ?? null)} />
                <label className="text-sm"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
                <Button type="submit" className="w-fit">Add category</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {categories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between px-4 py-3 text-sm">
                        <span>{category.name} <span className="text-muted-foreground">· {category.products_count}</span></span>
                        <button type="button" className="text-destructive" onClick={() => router.delete(`/admin/categories/${category.id}`)}>Delete</button>
                    </div>
                ))}
            </div>
        </AdminPage>
    );
}

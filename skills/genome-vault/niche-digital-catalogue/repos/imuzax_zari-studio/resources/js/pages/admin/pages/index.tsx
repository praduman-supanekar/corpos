import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Page = { id: number; title: string; slug: string; type: string; is_published: boolean; show_in_footer: boolean };

export default function Pages({ pages }: { pages: Page[] }) {
    const form = useForm({ title: '', slug: '', type: 'page', excerpt: '', content: '', is_published: true, show_in_footer: false, meta_title: '', meta_description: '', meta_keywords: '' });

    return (
        <AdminPage title="Pages and journal">
            <form className="grid max-w-2xl gap-3" onSubmit={(event) => { event.preventDefault(); form.post('/admin/pages', { onSuccess: () => form.reset('title', 'content', 'excerpt') }); }}>
                <Field label="Title"><input className={inputClass} value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} /></Field>
                <Field label="Type">
                    <select className={inputClass} value={form.data.type} onChange={(event) => form.setData('type', event.target.value)}>
                        <option value="page">Page</option>
                        <option value="post">Journal post</option>
                    </select>
                </Field>
                <Field label="Excerpt"><input className={inputClass} value={form.data.excerpt} onChange={(event) => form.setData('excerpt', event.target.value)} /></Field>
                <Field label="Content"><textarea className={`${inputClass} min-h-40 py-2`} value={form.data.content} onChange={(event) => form.setData('content', event.target.value)} /></Field>
                <Field label="Meta title"><input className={inputClass} value={form.data.meta_title} onChange={(event) => form.setData('meta_title', event.target.value)} /></Field>
                <Field label="Meta description"><input className={inputClass} value={form.data.meta_description} onChange={(event) => form.setData('meta_description', event.target.value)} /></Field>
                <label className="text-sm"><input type="checkbox" checked={form.data.is_published} onChange={(event) => form.setData('is_published', event.target.checked)} /> Published</label>
                <label className="text-sm"><input type="checkbox" checked={form.data.show_in_footer} onChange={(event) => form.setData('show_in_footer', event.target.checked)} /> Footer</label>
                <Button type="submit" className="w-fit">Save</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {pages.map((page) => (
                    <div key={page.id} className="flex justify-between px-4 py-3 text-sm">
                        <span>{page.title} · {page.type}</span>
                        <button type="button" className="text-destructive" onClick={() => router.delete(`/admin/pages/${page.id}`)}>Delete</button>
                    </div>
                ))}
            </div>
        </AdminPage>
    );
}

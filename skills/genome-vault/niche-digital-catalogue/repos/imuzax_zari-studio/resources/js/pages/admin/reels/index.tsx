import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Reel = { id: number; title: string; video_url: string; is_active: boolean; product?: { name: string } | null };
type Product = { id: number; name: string };

export default function Reels({ reels, products }: { reels: Reel[]; products: Product[] }) {
    const form = useForm({ title: '', caption: '', video_url: '', product_id: '', is_active: true });

    return (
        <AdminPage title="Reels">
            <form className="grid max-w-xl gap-3" onSubmit={(event) => { event.preventDefault(); form.post('/admin/reels', { onSuccess: () => form.reset('title', 'video_url') }); }}>
                <Field label="Title"><input className={inputClass} value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} /></Field>
                <Field label="YouTube or Vimeo URL"><input className={inputClass} value={form.data.video_url} onChange={(event) => form.setData('video_url', event.target.value)} /></Field>
                <Field label="Caption"><input className={inputClass} value={form.data.caption} onChange={(event) => form.setData('caption', event.target.value)} /></Field>
                <select className={inputClass} value={form.data.product_id} onChange={(event) => form.setData('product_id', event.target.value)}>
                    <option value="">No product</option>
                    {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
                <label className="text-sm"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
                <Button type="submit" className="w-fit">Add reel</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {reels.map((reel) => (
                    <div key={reel.id} className="flex justify-between px-4 py-3 text-sm">
                        <span>{reel.title}</span>
                        <button type="button" className="text-destructive" onClick={() => router.delete(`/admin/reels/${reel.id}`)}>Delete</button>
                    </div>
                ))}
            </div>
        </AdminPage>
    );
}

import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Coupon = { id: number; code: string; type: string; value: string; min_order: string; is_active: boolean; used_count: number; usage_limit: number | null; description: string | null };

export default function Coupons({ coupons }: { coupons: Coupon[] }) {
    const form = useForm({ code: '', type: 'percent', value: '', min_order: '', max_discount: '', usage_limit: '', description: '', is_active: true });

    return (
        <AdminPage title="Coupons">
            <form className="grid max-w-xl gap-3 md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); form.post('/admin/coupons', { onSuccess: () => form.reset() }); }}>
                <Field label="Code"><input className={inputClass} value={form.data.code} onChange={(event) => form.setData('code', event.target.value)} /></Field>
                <Field label="Type">
                    <select className={inputClass} value={form.data.type} onChange={(event) => form.setData('type', event.target.value)}>
                        <option value="percent">Percent</option>
                        <option value="fixed">Fixed amount</option>
                    </select>
                </Field>
                <Field label="Value"><input className={inputClass} value={form.data.value} onChange={(event) => form.setData('value', event.target.value)} /></Field>
                <Field label="Minimum order"><input className={inputClass} value={form.data.min_order} onChange={(event) => form.setData('min_order', event.target.value)} /></Field>
                <Field label="Max discount"><input className={inputClass} value={form.data.max_discount} onChange={(event) => form.setData('max_discount', event.target.value)} /></Field>
                <Field label="Usage limit"><input className={inputClass} value={form.data.usage_limit} onChange={(event) => form.setData('usage_limit', event.target.value)} /></Field>
                <Field label="Description"><input className={inputClass} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field>
                <label className="text-sm"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
                <Button type="submit" className="w-fit">Save coupon</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {coupons.map((coupon) => (
                    <div key={coupon.id} className="flex justify-between px-4 py-3 text-sm">
                        <span>{coupon.code} · {coupon.type} {coupon.value} · used {coupon.used_count}</span>
                        <button type="button" className="text-destructive" onClick={() => router.delete(`/admin/coupons/${coupon.id}`)}>Delete</button>
                    </div>
                ))}
            </div>
        </AdminPage>
    );
}

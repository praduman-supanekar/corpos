import { useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { HelpFrame } from '@/components/store/help-frame';
import { Seo } from '@/components/store/seo';

export default function Bulk() {
    const form = useForm({ name: '', company: '', email: '', phone: '', product_interest: '', quantity: '', message: '' });

    return (
        <HelpFrame title="For shops" intro="Boutiques and wedding orders. Tell us the piece, the finish, how many, and the date. We send a price before you pay.">
            <Seo title="For shops" description="Wholesale plated jewellery for boutiques and wedding orders, finished in Jaipur." path="/bulk-orders" />
            <form
                className="grid max-w-2xl gap-4 rounded-2xl bg-white p-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.transform((data) => ({ ...data, quantity: data.quantity ? Number(data.quantity) : null }));
                    form.post('/bulk-orders', { preserveScroll: true, onSuccess: () => form.reset('message') });
                }}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Name" error={form.errors.name}>
                        <input className="help-field" autoComplete="name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} />
                    </Field>
                    <Field label="Company or family name" error={form.errors.company}>
                        <input className="help-field" value={form.data.company} onChange={(event) => form.setData('company', event.target.value)} />
                    </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Email" error={form.errors.email}>
                        <input className="help-field" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                    </Field>
                    <Field label="Phone" error={form.errors.phone}>
                        <input className="help-field" autoComplete="tel" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                    </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
                    <Field label="What do you need?" error={form.errors.product_interest}>
                        <input className="help-field" placeholder="Twist hoops, gold plate" value={form.data.product_interest} onChange={(event) => form.setData('product_interest', event.target.value)} />
                    </Field>
                    <Field label="Quantity" error={form.errors.quantity}>
                        <input className="help-field" inputMode="numeric" value={form.data.quantity} onChange={(event) => form.setData('quantity', event.target.value)} />
                    </Field>
                </div>
                <Field label="Date and notes" error={form.errors.message}>
                    <textarea className="help-field min-h-32 py-2" placeholder="When you need them, and the city they should reach." value={form.data.message} onChange={(event) => form.setData('message', event.target.value)} />
                </Field>
                <button disabled={form.processing} className="h-12 w-fit rounded-full bg-[#1c1714] px-6 text-sm text-white disabled:opacity-40">
                    {form.processing ? 'Sending…' : 'Ask for a quote'}
                </button>
            </form>
        </HelpFrame>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-[#1c1714]">{label}</span>
            {children}
            {error && <span className="text-[#9c4221]">{error}</span>}
        </label>
    );
}

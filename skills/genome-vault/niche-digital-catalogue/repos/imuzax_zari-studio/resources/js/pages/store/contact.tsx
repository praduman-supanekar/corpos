import { useForm, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { HelpFrame } from '@/components/store/help-frame';
import { Seo } from '@/components/store/seo';

export default function Contact() {
    const { store } = usePage().props;
    const form = useForm({ name: '', email: '', phone: '', subject: '', message: '' });

    return (
        <HelpFrame title="Contact" intro="Write about an order, a size, or something that arrived wrong. Put the order number in the subject if you have one.">
            <Seo title="Contact" description="Write to the Zari Studio bench about an order, a finish, or a return." path="/contact" />
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
                <form
                    className="grid gap-4 rounded-2xl bg-white p-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/contact', { preserveScroll: true, onSuccess: () => form.reset() });
                    }}
                >
                    <Field label="Name" error={form.errors.name}>
                        <input className="help-field" autoComplete="name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} />
                    </Field>
                    <Field label="Email" error={form.errors.email}>
                        <input className="help-field" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Phone" error={form.errors.phone}>
                            <input className="help-field" autoComplete="tel" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                        </Field>
                        <Field label="Subject" error={form.errors.subject}>
                            <input className="help-field" placeholder="Order number, if you have one" value={form.data.subject} onChange={(event) => form.setData('subject', event.target.value)} />
                        </Field>
                    </div>
                    <Field label="Message" error={form.errors.message}>
                        <textarea className="help-field min-h-32 py-2" value={form.data.message} onChange={(event) => form.setData('message', event.target.value)} />
                    </Field>
                    <button disabled={form.processing} className="h-12 w-fit rounded-full bg-[#1c1714] px-6 text-sm text-white disabled:opacity-40">
                        {form.processing ? 'Sending…' : 'Send'}
                    </button>
                </form>
                <aside className="rounded-2xl bg-white p-5 text-sm leading-6 text-[#3c4450]">
                    <p className="font-medium text-[#1c1714]">{store.address}</p>
                    <p className="mt-3">Tuesday to Sunday, 11:00–7:30<br />Monday the floor is closed</p>
                    <p className="mt-3"><a href={`tel:${store.phone}`}>{store.phone}</a><br /><a href={`mailto:${store.email}`}>{store.email}</a></p>
                    <p className="mt-4 text-[#5c6570]">For a wedding or an office quantity, use <a className="underline" href="/bulk-orders">bulk orders</a>.</p>
                </aside>
            </div>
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

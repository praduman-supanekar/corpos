import { useForm } from '@inertiajs/react';
import { AdminPage, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import type { Paginator } from '@/types/commerce';

type Inquiry = { id: number; name: string; company: string | null; email: string; phone: string; product_interest: string | null; quantity: number | null; message: string; status: string; admin_note: string | null };

export default function Inquiries({ inquiries }: { inquiries: Paginator<Inquiry> }) {
    return (
        <AdminPage title="Bulk inquiries">
            <div className="grid gap-4">
                {inquiries.data.map((inquiry) => <InquiryCard key={inquiry.id} inquiry={inquiry} />)}
            </div>
        </AdminPage>
    );
}

function InquiryCard({ inquiry }: { inquiry: Inquiry }) {
    const form = useForm({ status: inquiry.status, admin_note: inquiry.admin_note ?? '' });

    return (
        <form className="grid gap-2 rounded-xl border p-4 text-sm" onSubmit={(event) => { event.preventDefault(); form.put(`/admin/inquiries/${inquiry.id}`); }}>
            <p className="font-medium">{inquiry.name} {inquiry.company && `· ${inquiry.company}`}</p>
            <p>{inquiry.email} · {inquiry.phone}</p>
            <p>{inquiry.product_interest} · qty {inquiry.quantity}</p>
            <p className="text-muted-foreground">{inquiry.message}</p>
            <select className={inputClass} value={form.data.status} onChange={(event) => form.setData('status', event.target.value)}>
                {['new', 'contacted', 'quoted', 'closed'].map((status) => <option key={status}>{status}</option>)}
            </select>
            <textarea className={`${inputClass} min-h-16 py-2`} value={form.data.admin_note} onChange={(event) => form.setData('admin_note', event.target.value)} />
            <Button type="submit" className="w-fit" variant="outline">Update</Button>
        </form>
    );
}

import { Link } from '@inertiajs/react';
import { AdminPage, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import type { Paginator } from '@/types/commerce';

type Customer = { id: number; name: string; email: string; phone: string | null; orders_count: number };

export default function Customers({ customers, q }: { customers: Paginator<Customer>; q: string }) {
    return (
        <AdminPage title="Customers">
            <form className="flex gap-2">
                <input className={`${inputClass} max-w-sm`} name="q" defaultValue={q} placeholder="Name or email" />
                <Button variant="outline" type="submit">Search</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {customers.data.map((customer) => (
                    <Link key={customer.id} href={`/admin/customers/${customer.id}`} className="flex justify-between px-4 py-3 text-sm">
                        <span>{customer.name}<br /><span className="text-muted-foreground">{customer.email}</span></span>
                        <span>{customer.orders_count} orders</span>
                    </Link>
                ))}
            </div>
        </AdminPage>
    );
}

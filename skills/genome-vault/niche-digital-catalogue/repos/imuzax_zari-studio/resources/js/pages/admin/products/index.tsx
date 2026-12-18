import { Link, router } from '@inertiajs/react';
import { AdminPage, inputClass } from '@/components/admin/ui';
import { useMoney } from '@/components/store/money';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Paginator } from '@/types/commerce';

type Row = {
    id: number;
    name: string;
    sku: string | null;
    price: string;
    stock: number;
    is_active: boolean;
    is_featured: boolean;
    category: string | null;
    image: string | null;
};

export default function Products({ products, q }: { products: Paginator<Row>; q: string }) {
    const money = useMoney();

    return (
        <AdminPage title="Products" action={<Button asChild><Link href="/admin/products/create">Add product</Link></Button>}>
            <form className="flex gap-2">
                <input className={inputClass} name="q" defaultValue={q} placeholder="Search name or SKU" />
                <Button type="submit" variant="outline">Search</Button>
            </form>
            <div className="overflow-x-auto rounded-xl border">
                <table className="w-full text-sm">
                    <thead className="border-b text-left text-muted-foreground">
                        <tr>
                            <th className="p-3">Product</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {products.data.map((product) => (
                            <tr key={product.id} className="border-b">
                                <td className="p-3">
                                    <div className="flex items-center gap-3">
                                        {product.image && <img src={product.image} alt="" className="size-12 rounded object-cover" />}
                                        <div>
                                            <p className="font-medium">{product.name}</p>
                                            <p className="text-xs text-muted-foreground">{product.category} {product.sku && `· ${product.sku}`}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>{money(product.price)}</td>
                                <td>{product.stock}</td>
                                <td>{product.is_active ? <Badge>Live</Badge> : <Badge variant="secondary">Hidden</Badge>}</td>
                                <td className="pr-3 text-right">
                                    <Link href={`/admin/products/${product.id}/edit`} className="underline">Edit</Link>
                                    <button className="ml-3 text-destructive" type="button" onClick={() => { if (confirm('Delete this product?')) router.delete(`/admin/products/${product.id}`); }}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminPage>
    );
}

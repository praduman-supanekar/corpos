import { router } from '@inertiajs/react';
import { AdminPage } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import type { Paginator } from '@/types/commerce';

type Review = { id: number; name: string; rating: number; title: string | null; body: string; is_approved: boolean; product: { name: string } | null };

export default function Reviews({ reviews }: { reviews: Paginator<Review> }) {
    return (
        <AdminPage title="Reviews">
            <div className="grid gap-3">
                {reviews.data.map((review) => (
                    <article key={review.id} className="rounded-xl border p-4 text-sm">
                        <p className="font-medium">{review.product?.name} · {review.rating}/5 · {review.name}</p>
                        {review.title && <p>{review.title}</p>}
                        <p className="text-muted-foreground">{review.body}</p>
                        <div className="mt-3 flex gap-2">
                            <Button type="button" variant="outline" onClick={() => router.put(`/admin/reviews/${review.id}`, { is_approved: !review.is_approved })}>
                                {review.is_approved ? 'Unpublish' : 'Approve'}
                            </Button>
                            <Button type="button" variant="destructive" onClick={() => router.delete(`/admin/reviews/${review.id}`)}>Delete</Button>
                        </div>
                    </article>
                ))}
            </div>
        </AdminPage>
    );
}

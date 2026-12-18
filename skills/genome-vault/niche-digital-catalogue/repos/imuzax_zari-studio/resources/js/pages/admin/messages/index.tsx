import { router } from '@inertiajs/react';
import { AdminPage } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';
import type { Paginator } from '@/types/commerce';

type Message = { id: number; name: string; email: string; phone: string | null; subject: string | null; message: string; is_read: boolean };

export default function Messages({ messages }: { messages: Paginator<Message> }) {
    return (
        <AdminPage title="Messages">
            <div className="grid gap-3">
                {messages.data.map((message) => (
                    <article key={message.id} className="rounded-xl border p-4 text-sm">
                        <p className="font-medium">{message.name} · {message.email} {message.is_read ? '' : '· new'}</p>
                        <p>{message.subject}</p>
                        <p className="text-muted-foreground">{message.message}</p>
                        <div className="mt-3 flex gap-2">
                            {!message.is_read && <Button variant="outline" type="button" onClick={() => router.put(`/admin/messages/${message.id}/read`)}>Mark read</Button>}
                            <Button variant="destructive" type="button" onClick={() => router.delete(`/admin/messages/${message.id}`)}>Delete</Button>
                        </div>
                    </article>
                ))}
            </div>
        </AdminPage>
    );
}

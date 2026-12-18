import { useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

type Member = { id: number; name: string; email: string; role: string; phone: string | null };

export default function Team({ users }: { users: Member[] }) {
    const form = useForm({ name: '', email: '', phone: '', role: 'staff', password: '', password_confirmation: '' });

    return (
        <AdminPage title="Team">
            <form className="grid max-w-xl gap-3" onSubmit={(event) => { event.preventDefault(); form.post('/admin/team', { onSuccess: () => form.reset('password', 'password_confirmation') }); }}>
                <Field label="Name"><input className={inputClass} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} /></Field>
                <Field label="Email"><input className={inputClass} value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} /></Field>
                <Field label="Role">
                    <select className={inputClass} value={form.data.role} onChange={(event) => form.setData('role', event.target.value)}>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                    </select>
                </Field>
                <Field label="Password"><input type="password" className={inputClass} value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} /></Field>
                <Field label="Confirm"><input type="password" className={inputClass} value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} /></Field>
                <Button type="submit" className="w-fit">Add member</Button>
            </form>
            <div className="divide-y rounded-xl border">
                {users.map((user) => <RoleRow key={user.id} user={user} />)}
            </div>
        </AdminPage>
    );
}

function RoleRow({ user }: { user: Member }) {
    const form = useForm({ role: user.role });

    return (
        <form className="flex items-center justify-between gap-3 px-4 py-3 text-sm" onSubmit={(event) => { event.preventDefault(); form.put(`/admin/team/${user.id}`); }}>
            <span>{user.name}<br /><span className="text-muted-foreground">{user.email}</span></span>
            <select className={`${inputClass} max-w-32`} value={form.data.role} onChange={(event) => form.setData('role', event.target.value)}>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
            </select>
            <Button type="submit" variant="outline">Save</Button>
        </form>
    );
}

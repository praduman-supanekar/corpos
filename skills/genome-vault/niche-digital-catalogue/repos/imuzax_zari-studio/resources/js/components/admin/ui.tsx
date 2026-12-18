import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export function AdminPage({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <Head title={title} />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {action}
            </div>
            {children}
        </div>
    );
}

export function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
    return (
        <label className="grid gap-1.5 text-sm">
            <span className="font-medium">{label}</span>
            {children}
            {error && <span className="text-xs text-destructive">{error}</span>}
        </label>
    );
}

export const inputClass = 'border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2';

export function Empty({ href, label }: { href?: string; label: string }) {
    return (
        <p className="text-sm text-muted-foreground">
            {label} {href && <Link href={href} className="underline">Create one</Link>}
        </p>
    );
}

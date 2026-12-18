import { router, useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

const effects = [
    { id: 'lights', label: 'Growing lights' },
    { id: 'diyas', label: 'Festival diyas' },
    { id: 'sparkle', label: 'Sparkle' },
    { id: 'petals', label: 'Falling petals' },
    { id: 'shimmer', label: 'Gold shimmer' },
] as const;

type Banner = {
    id: number;
    title: string;
    subtitle: string | null;
    placement: string;
    link: string | null;
    button_text: string | null;
    offer_code: string | null;
    effects: string[] | null;
    sort_order: number;
    is_active: boolean;
    image_url: string | null;
};

export default function Banners({ banners }: { banners: Banner[] }) {
    return (
        <AdminPage title="Homepage slides">
            <p className="max-w-2xl text-sm text-muted-foreground">
                Hero slides play by themselves on the homepage. Add as many as you want, edit the copy, and tick the light effects. These are animations, not video.
            </p>
            <BannerForm />
            <div className="grid gap-4">
                {banners.map((banner) => (
                    <BannerForm key={banner.id} banner={banner} />
                ))}
            </div>
        </AdminPage>
    );
}

function BannerForm({ banner }: { banner?: Banner }) {
    const form = useForm({
        title: banner?.title ?? '',
        subtitle: banner?.subtitle ?? '',
        link: banner?.link ?? '',
        button_text: banner?.button_text ?? '',
        offer_code: banner?.offer_code ?? '',
        placement: banner?.placement ?? 'hero',
        sort_order: banner?.sort_order ?? 0,
        is_active: banner?.is_active ?? true,
        effects: banner?.effects ?? [],
        image: null as File | null,
    });

    const toggle = (id: string) => {
        const current = form.data.effects;
        form.setData('effects', current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    };

    return (
        <form
            className="grid max-w-xl gap-3 rounded-xl border p-4"
            onSubmit={(event) => {
                event.preventDefault();
                const options = { forceFormData: true, preserveScroll: true as const };
                if (banner) {
                    form.put(`/admin/banners/${banner.id}`, options);
                    return;
                }
                form.post('/admin/banners', { ...options, onSuccess: () => form.reset() });
            }}
        >
            <p className="text-sm font-medium">{banner ? `Edit: ${banner.title}` : 'New slide'}</p>
            {banner?.image_url && <img src={banner.image_url} alt="" className="h-28 w-full rounded-lg object-cover" />}
            <Field label="Title"><input className={inputClass} value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} /></Field>
            <Field label="Subtitle"><input className={inputClass} value={form.data.subtitle} onChange={(event) => form.setData('subtitle', event.target.value)} /></Field>
            <Field label="Link"><input className={inputClass} value={form.data.link} onChange={(event) => form.setData('link', event.target.value)} /></Field>
            <Field label="Button"><input className={inputClass} value={form.data.button_text} onChange={(event) => form.setData('button_text', event.target.value)} /></Field>
            <Field label="Offer code"><input className={inputClass} value={form.data.offer_code} placeholder="HOUSE15" onChange={(event) => form.setData('offer_code', event.target.value)} /></Field>
            <Field label="Order"><input className={inputClass} type="number" value={form.data.sort_order} onChange={(event) => form.setData('sort_order', Number(event.target.value))} /></Field>
            <select className={inputClass} value={form.data.placement} onChange={(event) => form.setData('placement', event.target.value)}>
                <option value="hero">Hero slide</option>
                <option value="promo">Promo</option>
                <option value="mid">Mid page</option>
            </select>
            <fieldset className="grid gap-2 text-sm">
                <legend>Effects</legend>
                {effects.map((effect) => (
                    <label key={effect.id} className="flex items-center gap-2">
                        <input type="checkbox" checked={form.data.effects.includes(effect.id)} onChange={() => toggle(effect.id)} />
                        {effect.label}
                    </label>
                ))}
            </fieldset>
            <input type="file" accept="image/*" onChange={(event) => form.setData('image', event.target.files?.[0] ?? null)} />
            <label className="text-sm"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} /> Active</label>
            <div className="flex gap-3">
                <Button type="submit" className="w-fit">{banner ? 'Save slide' : 'Add slide'}</Button>
                {banner && (
                    <button type="button" className="text-sm text-destructive" onClick={() => router.delete(`/admin/banners/${banner.id}`)}>Delete</button>
                )}
            </div>
        </form>
    );
}

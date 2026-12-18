import { useForm } from '@inertiajs/react';
import { AdminPage, Field, inputClass } from '@/components/admin/ui';
import { Button } from '@/components/ui/button';

export default function Settings({ values, logo_url }: { values: Record<string, string>; logo_url: string | null }) {
    const form = useForm({
        site_name: values['general.site_name'] ?? '',
        tagline: values['general.tagline'] ?? '',
        email: values['general.email'] ?? '',
        phone: values['general.phone'] ?? '',
        whatsapp: values['general.whatsapp'] ?? '',
        address: values['general.address'] ?? '',
        announcement: values['general.announcement'] ?? '',
        seo_title: values['seo.title'] ?? '',
        seo_description: values['seo.description'] ?? '',
        seo_keywords: values['seo.keywords'] ?? '',
        instagram: values['social.instagram'] ?? '',
        facebook: values['social.facebook'] ?? '',
        youtube: values['social.youtube'] ?? '',
        pinterest: values['social.pinterest'] ?? '',
        currency_symbol: values['commerce.currency_symbol'] ?? '₹',
        currency_code: values['commerce.currency_code'] ?? 'INR',
        shipping_flat: values['commerce.shipping_flat'] ?? '0',
        free_shipping_over: values['commerce.free_shipping_over'] ?? '0',
        tax_percent: values['commerce.tax_percent'] ?? '0',
        upi_id: values['commerce.upi_id'] ?? '',
        bank_details: values['commerce.bank_details'] ?? '',
        cod_enabled: values['commerce.cod_enabled'] === '1',
        logo: null as File | null,
    });

    const textFields: [keyof typeof form.data, string][] = [
        ['site_name', 'Site name'],
        ['tagline', 'Tagline'],
        ['email', 'Email'],
        ['phone', 'Phone'],
        ['whatsapp', 'WhatsApp number'],
        ['address', 'Address'],
        ['announcement', 'Announcement bar'],
        ['seo_title', 'Default meta title'],
        ['seo_description', 'Default meta description'],
        ['seo_keywords', 'Default keywords'],
        ['instagram', 'Instagram'],
        ['facebook', 'Facebook'],
        ['youtube', 'YouTube'],
        ['pinterest', 'Pinterest'],
        ['currency_symbol', 'Currency symbol'],
        ['currency_code', 'Currency code'],
        ['shipping_flat', 'Flat shipping'],
        ['free_shipping_over', 'Free shipping over'],
        ['tax_percent', 'Tax percent'],
        ['upi_id', 'UPI ID'],
    ];

    return (
        <AdminPage title="Site settings">
            <form
                className="grid max-w-2xl gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.transform((data) => ({
                        _method: 'put',
                        logo: data.logo,
                        general: {
                            site_name: data.site_name,
                            tagline: data.tagline,
                            email: data.email,
                            phone: data.phone,
                            whatsapp: data.whatsapp,
                            address: data.address,
                            announcement: data.announcement,
                        },
                        seo: {
                            title: data.seo_title,
                            description: data.seo_description,
                            keywords: data.seo_keywords,
                        },
                        social: {
                            instagram: data.instagram,
                            facebook: data.facebook,
                            youtube: data.youtube,
                            pinterest: data.pinterest,
                        },
                        commerce: {
                            currency_symbol: data.currency_symbol,
                            currency_code: data.currency_code,
                            shipping_flat: data.shipping_flat,
                            free_shipping_over: data.free_shipping_over,
                            tax_percent: data.tax_percent,
                            upi_id: data.upi_id,
                            bank_details: data.bank_details,
                            cod_enabled: data.cod_enabled ? '1' : '0',
                        },
                    }));
                    form.post('/admin/settings', { forceFormData: true });
                }}
            >
                {logo_url && <img src={logo_url} alt="Current logo" className="h-12 w-auto" />}
                <Field label="Logo"><input type="file" accept="image/*" onChange={(event) => form.setData('logo', event.target.files?.[0] ?? null)} /></Field>
                {textFields.map(([key, label]) => (
                    <Field key={key} label={label}>
                        <input className={inputClass} value={String(form.data[key] ?? '')} onChange={(event) => form.setData(key, event.target.value)} />
                    </Field>
                ))}
                <Field label="Bank details"><textarea className={`${inputClass} min-h-28 py-2`} value={form.data.bank_details} onChange={(event) => form.setData('bank_details', event.target.value)} /></Field>
                <label className="text-sm"><input type="checkbox" checked={form.data.cod_enabled} onChange={(event) => form.setData('cod_enabled', event.target.checked)} /> Cash on delivery</label>
                <Button type="submit">Save settings</Button>
            </form>
        </AdminPage>
    );
}

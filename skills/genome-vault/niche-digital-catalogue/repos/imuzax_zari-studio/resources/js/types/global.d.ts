import type { Auth } from '@/types/auth';
import type { FooterPage, NavCategory, StoreSettings } from '@/types/commerce';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            store: StoreSettings;
            cartCount: number;
            bag: { count: number; total: string };
            wishlistCount: number;
            navCategories: NavCategory[];
            footerPages: FooterPage[];
            [key: string]: unknown;
        };
    }
}

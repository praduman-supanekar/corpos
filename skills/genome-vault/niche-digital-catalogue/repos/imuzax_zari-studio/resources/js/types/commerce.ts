export type StoreSettings = {
    site_name: string;
    tagline: string;
    logo: string | null;
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    announcement: string;
    currency_symbol: string;
    currency_code: string;
    free_shipping_over: string;
    shipping_flat: string;
    socials: {
        instagram: string;
        facebook: string;
        youtube: string;
        pinterest: string;
    };
    seo: {
        title: string;
        description: string;
        keywords: string;
        image: string | null;
    };
};

export type NavCategory = { name: string; slug: string; children?: { name: string; slug: string }[] };
export type FooterPage = { title: string; slug: string; type: string };

export type ProductCard = {
    id: number;
    name: string;
    slug: string;
    price: string;
    compare_price: string | null;
    brand: string | null;
    category: string | null;
    short_description: string | null;
    image: string | null;
    image_alt: string;
    in_stock: boolean;
    is_featured: boolean;
    default_variant_id: number | null;
    rating: number | null;
    reviews_count: number;
};

export type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export type CartLine = {
    key: string;
    product_id: number;
    variant_id: number | null;
    name: string;
    slug: string;
    sku: string | null;
    variant_label: string | null;
    image: string | null;
    image_alt: string;
    unit_price: string;
    quantity: number;
    line_total: string;
    stock: number;
};

export type CartSummary = {
    items: CartLine[];
    count: number;
    subtotal: string;
    discount: string;
    shipping: string;
    tax: string;
    total: string;
    coupon: { code: string; description: string | null } | null;
    coupon_error: string | null;
};

export type VariantOption = {
    id: number;
    sku: string | null;
    name: string;
    size: string | null;
    color: string | null;
    color_hex: string | null;
    price: string | null;
    compare_price: string | null;
    stock: number;
    is_active: boolean;
};

const rawSiteUrl =
  (import.meta.env.SITE_URL as string | undefined) ||
  (typeof window !== 'undefined' ? window.location.origin : '') ||
  'https://surya-teja-gadwal-sarees.vercel.app';

export const SITE_URL = rawSiteUrl.trim().replace(/\/+$/, '');
export const SITE_NAME = 'Surya Teja Handlooms';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/Surya-Teja-4.svg`;

export function slugify(text?: string | null): string {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildProductPath(
  product: { id: string | number; name?: string | null },
  queryString?: string
): string {
  const rawId = String(product.id || '').trim();
  const slug = slugify(product.name);
  const segment = slug ? `${slug}--${encodeURIComponent(rawId)}` : encodeURIComponent(rawId);
  return `/product/${segment}${queryString ? `?${queryString}` : ''}`;
}

export function extractProductId(slugOrId?: string | null): string {
  if (!slugOrId) return '';
  const decoded = decodeURIComponent(String(slugOrId).trim());
  const idx = decoded.lastIndexOf('--');
  return idx !== -1 ? decoded.slice(idx + 2) : decoded;
}

export function buildCategoryPath(category: { id: string | number; name?: string | null }): string {
  const rawId = String(category.id || '').trim();
  if (!rawId || rawId === 'all') return '/products';
  const slug = slugify(category.name);
  const segment = slug ? `${slug}--${encodeURIComponent(rawId)}` : encodeURIComponent(rawId);
  return `/products/${segment}`;
}

export function extractCategoryId(slugOrId?: string | null): string {
  if (!slugOrId) return '';
  const decoded = decodeURIComponent(String(slugOrId).trim());
  const idx = decoded.lastIndexOf('--');
  return idx !== -1 ? decoded.slice(idx + 2) : decoded;
}

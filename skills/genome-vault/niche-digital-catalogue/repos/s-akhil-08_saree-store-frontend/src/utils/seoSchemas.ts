import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from './seoUrl';

export const getBreadcrumbSchema = (crumbs: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: crumb.name,
    item: crumb.path.startsWith('http')
      ? crumb.path
      : `${SITE_URL}${crumb.path.startsWith('/') ? crumb.path : `/${crumb.path}`}`,
  })),
});

export const getProductSchema = (product: {
  id: string;
  name: string;
  brand?: string;
  description?: string;
  image?: string;
  images?: string[];
  categoryName?: string;
}, path: string) => {
  const imageList = [product.image, ...(product.images || [])].filter(Boolean) as string[];
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: String(product.id),
    description:
      product.description ||
      `${product.name} — Authentic handcrafted handloom saree from ${SITE_NAME}.`,
    image: imageList.length > 0 ? imageList : [DEFAULT_OG_IMAGE],
    brand: {
      '@type': 'Brand',
      name: product.brand || SITE_NAME,
    },
    ...(product.categoryName ? { category: product.categoryName } : {}),
    url: `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`,
  };
};

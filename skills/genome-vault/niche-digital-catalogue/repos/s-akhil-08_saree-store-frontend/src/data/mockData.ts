export interface Category {
  id: string;
  name: string;
  image: string;
}

export interface ProductVariant {
  color: string;
  id: string;
  is_main?: boolean;
  image?: string;
  images?: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  image: string;
  images: string[];
  category: string;
  description: string;
  variants?: ProductVariant[];
  createdAt?: string;
  isNewArrival?: boolean;
}

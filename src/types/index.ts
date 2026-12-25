export interface ProductImageDTO {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface ProductVariantDTO {
  id: string;
  sku: string;
  size: string;
  colorName: string;
  colorHex: string;
  price: number;
  stock: number;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  _count?: { products: number };
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  materials: string;
  dimensions: string;
  careInstructions: string;
  categoryId: string;
  category?: { id?: string; name: string; slug: string };
  basePrice: number;
  discountPrice: number | null;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  isExclusive: boolean;
  ratingAvg: number;
  reviewCount: number;
  viewCount: number;
  soldCount: number;
  isActive: boolean;
  images: ProductImageDTO[];
  variants: ProductVariantDTO[];
}

export interface CartItemState {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  imageUrl: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface WishlistItemState {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  basePrice: number;
  categoryName: string;
  defaultVariantId: string;
  defaultVariantLabel: string;
  defaultStock: number;
}

export interface RecentlyViewedState {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  basePrice: number;
  categoryName: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "CUSTOMER" | "ADMIN";
}

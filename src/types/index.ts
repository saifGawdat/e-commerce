import type {
  Product,
  Category,
  Collection,
  ProductImage,
  Order,
  OrderItem,
  User,
  Settings,
  Coupon,
  CouponUsage,
} from "@prisma/client";

// Extended types with relations
export type ProductWithImages = Product & {
  images: ProductImage[];
};

export type ProductWithCategory = Product & {
  category: Category;
  images: ProductImage[];
};

export type ProductFull = Product & {
  category: Category;
  images: ProductImage[];
  collections: {
    collection: Collection;
  }[];
};

export type CollectionWithProducts = Collection & {
  products: {
    product: ProductWithImages;
  }[];
};

export type OrderWithItems = Order & {
  items: OrderItem[];
  user?: User | null;
};

// Cart types (for client-side state)
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  slug: string;
}

export interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
  getTotal: () => number;
  getItemCount: () => number;
}

// Wishlist types
export interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  slug: string;
}

export interface WishlistState {
  items: WishlistItem[];
  addItem: (item: Omit<WishlistItem, "id">) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  setItems: (items: WishlistItem[]) => void;
}

// UI State
export interface UIState {
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Filter types
export interface ProductFilters {
  category?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  material?: string;
  inStock?: boolean;
  featured?: boolean;
  isNew?: boolean;
  sort?: "price-asc" | "price-desc" | "newest" | "featured";
  search?: string;
}

// Checkout types
export interface CheckoutFormData {
  email: string;
  phone: string;
  name: string;
  street: string;
  city: string;
  governorate: string;
  postalCode?: string;
  notes?: string;
  paymentMethod: "WHATSAPP" | "PAYMOB" | "CASH_ON_DELIVERY";
}

// Settings type (for client)
export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string | null;
  whatsappEnabled: boolean;
  whatsappNumber: string | null;
  paymobEnabled: boolean;
  codEnabled: boolean;
  currency: string;
  currencySymbol: string;
  shippingFee: number;
  freeShippingThreshold: number | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
}

// Navigation
export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

// Form validation
export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

// Re-export Prisma types
export type { Product, Category, Collection, ProductImage, Order, OrderItem, User, Settings, Coupon, CouponUsage };

// Coupon types
export * from "./coupon";

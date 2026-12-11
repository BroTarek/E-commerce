export interface Category {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
}

export interface SubCategory {
  _id: string;
  name: string;
  category: string;
}

export interface Brand {
  _id: string;
  name: string;
  image?: string;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  quantity: number;
  sold: number;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage?: number;
  ratingsQuantity: number;
  imageCover: string;
  images: string[];
  category: Category | null;
  colors: string[];
  brand?: Brand | null;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
  subcategories?: string[];
}

export interface PaginationResult {
  currentPage: number;
  limit: number;
  numberOfPages: number;
  totalResults?: number;
  next?: number;
  prev?: number;
}

export interface ListResponse<T> {
  results: number;
  paginationResult: PaginationResult;
  data: T[];
}

/** A cart line as returned by the backend (product is populated). */
export interface CartItem {
  _id: string;
  product: Pick<Product, '_id' | 'title' | 'imageCover' | 'price' | 'quantity'> | null;
  quantity: number;
  color: string;
  price: number;
}

export interface Cart {
  _id?: string;
  cartItems: CartItem[];
  totalCartPrice: number;
  totalPriceAfterDiscount?: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'manager' | 'admin';
}

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

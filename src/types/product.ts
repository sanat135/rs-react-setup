export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export type ProductStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ProductsState {
  items: Product[];
  status: ProductStatus;
  error: string | null;
}

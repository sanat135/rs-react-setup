import type { Product } from '../types/product';

const API_URL = 'https://fakestoreapi.com/products';

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(API_URL, { signal });

  if (!response.ok) {
    throw new Error('Failed to load products.');
  }

  const products: Product[] = await response.json();

  return products;
}

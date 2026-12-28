import { useEffect, useState } from 'react';
import { createAppStore } from '../store/store';
import { restoreCart } from '../store/cartSlice';
import type { CartItem } from '../types/cart';

const STORAGE_KEY = 'nova-store-cart';

function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'productId' in value &&
    'quantity' in value &&
    typeof value.productId === 'number' &&
    typeof value.quantity === 'number' &&
    Number.isSafeInteger(value.productId) &&
    Number.isSafeInteger(value.quantity) &&
    value.productId > 0 &&
    value.quantity > 0
  );
}

function readCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed: unknown = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return;
  }
}

export function useCartStorage() {
  const [appStore] = useState(() => {
    const instance = createAppStore();

    instance.dispatch(restoreCart(readCart()));

    return instance;
  });

  useEffect(() => {
    let previousItems = appStore.getState().cart.items;

    return appStore.subscribe(() => {
      const currentItems = appStore.getState().cart.items;

      if (previousItems !== currentItems) {
        previousItems = currentItems;
        saveCart(currentItems);
      }
    });
  }, [appStore]);

  return appStore;
}

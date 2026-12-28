import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';

export const selectProducts = (state: RootState) => state.products.items;

export const selectProductsStatus = (state: RootState) => state.products.status;

export const selectProductsError = (state: RootState) => state.products.error;

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

export const selectCartProducts = createSelector(
  [selectCartItems, selectProducts],
  (items, products) =>
    items.flatMap((item) => {
      const product = products.find((current) => current.id === item.productId);

      if (!product) {
        return [];
      }

      return [
        {
          ...product,
          quantity: item.quantity,
          subtotal: (Math.round(product.price * 100) * item.quantity) / 100,
        },
      ];
    }),
);

export const selectCartTotal = createSelector(
  [selectCartProducts],
  (products) =>
    products.reduce(
      (total, product) => total + Math.round(product.price * 100) * product.quantity,
      0,
    ) / 100,
);

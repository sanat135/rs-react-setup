import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartState } from '../types/cart';

const initialState: CartState = {
  items: [],
};

function increaseQuantity(items: CartItem[], productId: number) {
  return items.map((item) =>
    item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
  );
}

function decreaseQuantity(items: CartItem[], productId: number) {
  return items
    .map((item) => (item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item))
    .filter((item) => item.quantity > 0);
}

function addProduct(items: CartItem[], productId: number) {
  const exists = items.some((item) => item.productId === productId);

  if (exists) {
    return increaseQuantity(items, productId);
  }

  return [...items, { productId, quantity: 1 }];
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<number>) => ({
      items: addProduct(state.items, action.payload),
    }),

    removeFromCart: (state, action: PayloadAction<number>) => ({
      items: state.items.filter((item) => item.productId !== action.payload),
    }),

    incrementQuantity: (state, action: PayloadAction<number>) => ({
      items: increaseQuantity(state.items, action.payload),
    }),

    decrementQuantity: (state, action: PayloadAction<number>) => ({
      items: decreaseQuantity(state.items, action.payload),
    }),

    clearCart: () => initialState,

    restoreCart: (_, action: PayloadAction<CartItem[]>) => ({
      items: action.payload,
    }),
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  restoreCart,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getProducts } from '../services/productsApi';
import type { Product, ProductsState } from '../types/product';

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { state: { products: ProductsState } }
>('products/fetchProducts', (_, { signal }) => getProducts(signal), {
  condition: (_, { getState }) => getState().products.status !== 'loading',
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => ({
        ...state,
        status: 'loading' as const,
        error: null,
      }))
      .addCase(fetchProducts.fulfilled, (_, action) => ({
        items: action.payload,
        status: 'success' as const,
        error: null,
      }))
      .addCase(fetchProducts.rejected, (state, action) => ({
        ...state,
        status: 'error' as const,
        error: action.error.message ?? 'Failed to load products.',
      }));
  },
});

export const productsReducer = productsSlice.reducer;

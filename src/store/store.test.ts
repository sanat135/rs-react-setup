import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAppStore } from './store';
import {
  addToCart,
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  restoreCart,
} from './cartSlice';
import { fetchProducts } from './productsSlice';
import {
  selectCartCount,
  selectCartItems,
  selectCartProducts,
  selectCartTotal,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from './selectors';

const product = {
  id: 1,
  title: 'Wireless Headphones',
  price: 49.99,
  description: 'Wireless headphones',
  category: 'electronics',
  image: '/headphones.png',
  rating: {
    rate: 4.8,
    count: 120,
  },
};

const secondProduct = {
  ...product,
  id: 2,
  title: 'Keyboard',
  price: 25,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Cart store', () => {
  it('starts with an empty cart', () => {
    const store = createAppStore();

    expect(selectCartItems(store.getState())).toEqual([]);
    expect(selectCartCount(store.getState())).toBe(0);
    expect(selectCartTotal(store.getState())).toBe(0);
  });

  it('adds a product', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));

    expect(selectCartItems(store.getState())).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('increases quantity when adding an existing product', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));

    expect(selectCartItems(store.getState())).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it('adds different products', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartCount(store.getState())).toBe(2);
    expect(selectCartItems(store.getState())).toHaveLength(2);
  });
});

describe('Cart quantity management', () => {
  it('increments only the selected product', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    store.dispatch(incrementQuantity(1));

    expect(selectCartItems(store.getState())).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('decrements quantity', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    store.dispatch(decrementQuantity(1));

    expect(selectCartCount(store.getState())).toBe(2);
  });

  it('removes products when quantity reaches zero', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(decrementQuantity(1));

    expect(selectCartItems(store.getState())).toEqual([]);
  });

  it('ignores an unknown product when incrementing', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(incrementQuantity(999));

    expect(selectCartCount(store.getState())).toBe(1);
  });
});

describe('Cart actions', () => {
  it('removes only the selected product', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    store.dispatch(removeFromCart(1));

    expect(selectCartItems(store.getState())).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it('clears the entire cart', () => {
    const store = createAppStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    store.dispatch(clearCart());

    expect(selectCartCount(store.getState())).toBe(0);
  });

  it('restores saved products', () => {
    const store = createAppStore();

    store.dispatch(
      restoreCart([
        { productId: 1, quantity: 3 },
        { productId: 2, quantity: 2 },
      ]),
    );

    expect(selectCartCount(store.getState())).toBe(5);
  });

  it('does not mutate the previous state', () => {
    const store = createAppStore();
    const previousState = store.getState();

    store.dispatch(addToCart(1));

    expect(previousState.cart.items).toEqual([]);
    expect(store.getState().products).toBe(previousState.products);
  });
});

describe('Products store', () => {
  it('starts with idle status', () => {
    const store = createAppStore();

    expect(selectProductsStatus(store.getState())).toBe('idle');
    expect(selectProducts(store.getState())).toEqual([]);
    expect(selectProductsError(store.getState())).toBeNull();
  });

  it('loads products successfully', async () => {
    const store = createAppStore();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([product]),
      }),
    );

    const request = store.dispatch(fetchProducts());

    expect(selectProductsStatus(store.getState())).toBe('loading');

    await request;

    expect(selectProductsStatus(store.getState())).toBe('success');
    expect(selectProducts(store.getState())).toEqual([product]);
  });

  it('handles unsuccessful responses', async () => {
    const store = createAppStore();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await store.dispatch(fetchProducts());

    expect(selectProductsStatus(store.getState())).toBe('error');
    expect(selectProductsError(store.getState())).toBe('Failed to load products.');
  });
});

describe('Products request handling', () => {
  it('handles network errors', async () => {
    const store = createAppStore();

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    await store.dispatch(fetchProducts());

    expect(selectProductsError(store.getState())).toBe('Network error');
  });

  it('prevents duplicate simultaneous requests', async () => {
    const store = createAppStore();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([product]),
    });

    vi.stubGlobal('fetch', fetchMock);

    await Promise.all([store.dispatch(fetchProducts()), store.dispatch(fetchProducts())]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('Cart selectors', () => {
  it('calculates total price and quantity', () => {
    const store = createAppStore();

    store.dispatch(fetchProducts.fulfilled([product, secondProduct], 'request-1', undefined));

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartTotal(store.getState())).toBe(124.98);
    expect(selectCartCount(store.getState())).toBe(3);
    expect(selectCartProducts(store.getState())[0]?.subtotal).toBe(99.98);
  });

  it('skips unavailable products', () => {
    const store = createAppStore();

    store.dispatch(addToCart(999));

    expect(selectCartProducts(store.getState())).toEqual([]);
    expect(selectCartTotal(store.getState())).toBe(0);
  });

  it('preserves memoized results for unchanged inputs', () => {
    const store = createAppStore();

    store.dispatch(fetchProducts.fulfilled([product], 'request-2', undefined));

    store.dispatch(addToCart(1));

    const first = selectCartProducts(store.getState());
    const second = selectCartProducts(store.getState());

    expect(first).toBe(second);
  });
});

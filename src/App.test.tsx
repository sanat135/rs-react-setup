import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const product = {
  id: 1,
  title: 'Wireless Headphones',
  price: 49.99,
  description: 'Premium headphones',
  category: 'electronics',
  image: '/headphones.png',
  rating: {
    rate: 4.8,
    count: 120,
  },
};

const products = [
  product,
  {
    ...product,
    id: 2,
    title: 'Black Jacket',
    category: 'clothing',
    price: 75,
  },
];

function mockProducts() {
  return {
    ok: true,
    json: () => Promise.resolve(products),
  };
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/#/');

  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockProducts()));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

async function renderShop() {
  const user = userEvent.setup();

  render(<App />);

  await screen.findByText('Wireless Headphones');

  return user;
}

async function addFirstProduct() {
  const user = await renderShop();

  await user.click(
    screen.getAllByRole('button', {
      name: 'Add to cart',
    })[0],
  );

  return user;
}

async function openCart() {
  const user = await addFirstProduct();

  await user.click(
    screen.getByRole('link', {
      name: /view cart/iu,
    }),
  );

  await screen.findByText('Shopping cart');

  return user;
}

describe('Product catalog', () => {
  it('renders products and prices', async () => {
    await renderShop();

    expect(screen.getByText('Black Jacket')).toBeInTheDocument();
    expect(screen.getByText('$49.99')).toBeInTheDocument();
    expect(screen.getByText('$75.00')).toBeInTheDocument();
    expect(screen.getByText('2 products found')).toBeInTheDocument();
  });

  it('searches products by name', async () => {
    const user = await renderShop();

    await user.type(screen.getByRole('searchbox'), 'headphones');

    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();

    expect(screen.queryByText('Black Jacket')).not.toBeInTheDocument();
  });

  it('filters products by category', async () => {
    const user = await renderShop();

    await user.selectOptions(screen.getByRole('combobox'), 'clothing');

    expect(screen.getByText('Black Jacket')).toBeInTheDocument();

    expect(screen.queryByText('Wireless Headphones')).not.toBeInTheDocument();
  });

  it('shows empty search results', async () => {
    const user = await renderShop();

    await user.type(screen.getByRole('searchbox'), 'xyz123');

    expect(screen.getByText('No products found.')).toBeInTheDocument();
  });
});

describe('Cart integration', () => {
  it('adds a product to the cart', async () => {
    await addFirstProduct();

    const summary = screen.getByRole('complementary', {
      name: 'Cart summary',
    });

    expect(within(summary).getByText('1 item')).toBeInTheDocument();
    expect(within(summary).getByText('$49.99')).toBeInTheDocument();
  });

  it('increases product quantity', async () => {
    const user = await openCart();

    await user.click(
      screen.getByRole('button', {
        name: /increase quantity/iu,
      }),
    );

    expect(screen.getByText('Total: $99.98')).toBeInTheDocument();
    expect(screen.getByText('2 items')).toBeInTheDocument();
  });

  it('decreases product quantity', async () => {
    const user = await openCart();

    await user.click(
      screen.getByRole('button', {
        name: /decrease quantity/iu,
      }),
    );

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });
});

describe('Cart removal', () => {
  it('removes a product', async () => {
    const user = await openCart();

    await user.click(
      screen.getByRole('button', {
        name: /remove wireless headphones/iu,
      }),
    );

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('clears the cart', async () => {
    const user = await openCart();

    await user.click(
      screen.getByRole('button', {
        name: 'Clear cart',
      }),
    );

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();

    expect(screen.queryByText('1 item')).not.toBeInTheDocument();
  });
});

describe('Cart persistence', () => {
  it('saves products to localStorage', async () => {
    await addFirstProduct();

    expect(localStorage.getItem('nova-store-cart')).toBe(
      JSON.stringify([{ productId: 1, quantity: 1 }]),
    );
  });

  it('restores saved products', async () => {
    localStorage.setItem('nova-store-cart', JSON.stringify([{ productId: 1, quantity: 3 }]));

    await renderShop();

    expect(screen.getByText('3 items')).toBeInTheDocument();
    expect(screen.getByText('$149.97')).toBeInTheDocument();
  });

  it('handles corrupted localStorage data', async () => {
    localStorage.setItem('nova-store-cart', 'invalid-json');

    await renderShop();

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('ignores invalid cart entries', async () => {
    localStorage.setItem(
      'nova-store-cart',
      JSON.stringify([
        { productId: 1, quantity: -1 },
        { productId: 2, quantity: 0 },
        null,
        { productId: 1, quantity: 1 },
      ]),
    );

    await renderShop();

    expect(screen.getByText('1 item')).toBeInTheDocument();
  });
});

describe('Theme context', () => {
  it('uses dark mode by default', async () => {
    await renderShop();

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('toggles theme in both directions', async () => {
    const user = await renderShop();

    const button = screen.getByRole('button', {
      name: 'Toggle theme',
    });

    await user.click(button);

    expect(localStorage.getItem('nova-theme')).toBe('light');

    await user.click(button);

    expect(localStorage.getItem('nova-theme')).toBe('dark');
  });

  it('restores saved light theme', async () => {
    localStorage.setItem('nova-theme', 'light');

    await renderShop();

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });
});

describe('Navigation', () => {
  it('preserves the cart on the about page', async () => {
    const user = await addFirstProduct();

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(await screen.findByText('OUR STORY')).toBeInTheDocument();

    expect(screen.getByText('1 item')).toBeInTheDocument();
  });

  it('renders the empty cart page', async () => {
    const user = await renderShop();

    await user.click(screen.getByRole('link', { name: /cart/iu }));

    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  it('renders a 404 page for unknown routes', async () => {
    window.history.replaceState(null, '', '/#/unknown');

    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('Page not found')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to shop' }));

    expect(await screen.findByText('Wireless Headphones')).toBeInTheDocument();
  });
});

describe('API error handling', () => {
  it('shows an error and retries loading', async () => {
    const user = userEvent.setup();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce(mockProducts()),
    );

    render(<App />);

    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Wireless Headphones')).toBeInTheDocument();
  });

  it('handles network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    render(<App />);

    expect(await screen.findByText('Network error')).toBeInTheDocument();
  });
});

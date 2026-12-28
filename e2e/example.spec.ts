import { test, expect } from '@playwright/test';

const products = [
  {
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
  },
  {
    id: 2,
    title: 'Black Jacket',
    price: 75,
    description: 'Premium jacket',
    category: 'clothing',
    image: '/jacket.png',
    rating: {
      rate: 4.5,
      count: 80,
    },
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({
      status: 200,
      json: products,
    }),
  );

  await page.goto('/');
});

test('displays product catalog', async ({ page }) => {
  await expect(page.getByText('Wireless Headphones')).toBeVisible();

  await expect(page.getByText('Black Jacket')).toBeVisible();

  await expect(page.getByText('2 products found')).toBeVisible();
});

test('adds a product to the cart', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  const summary = page.getByRole('complementary', {
    name: 'Cart summary',
  });

  await expect(summary.getByText('1 item')).toBeVisible();
  await expect(summary.getByText('$49.99')).toBeVisible();
});

test('increases product quantity', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  await page
    .getByRole('link', {
      name: /view cart/iu,
    })
    .click();

  await page
    .getByRole('button', {
      name: /increase quantity/iu,
    })
    .click();

  await expect(page.getByText('2 items')).toBeVisible();
  await expect(page.getByText('Total: $99.98')).toBeVisible();
});

test('decreases product quantity', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  await page
    .getByRole('link', {
      name: /view cart/iu,
    })
    .click();

  await page
    .getByRole('button', {
      name: /decrease quantity/iu,
    })
    .click();

  await expect(page.getByText('Your cart is empty')).toBeVisible();
});

test('removes a product', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  await page
    .getByRole('link', {
      name: /view cart/iu,
    })
    .click();

  await page
    .getByRole('button', {
      name: /remove wireless headphones/iu,
    })
    .click();

  await expect(page.getByText('Your cart is empty')).toBeVisible();
});

test('calculates multiple product totals', async ({ page }) => {
  const buttons = page.getByRole('button', {
    name: 'Add to cart',
  });

  await buttons.first().click();
  await buttons.last().click();

  await expect(page.getByText('2 items')).toBeVisible();
  await expect(page.getByText('$124.99')).toBeVisible();
});

test('preserves cart across navigation', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  await page
    .getByRole('link', {
      name: 'About',
    })
    .click();

  await expect(page.getByText('OUR STORY')).toBeVisible();
  await expect(page.getByText('1 item')).toBeVisible();

  await page
    .getByRole('link', {
      name: 'Shop',
    })
    .click();

  await expect(page.getByText('1 item')).toBeVisible();
});

test('preserves cart after reload', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  await expect(page.getByText('1 item')).toBeVisible();

  await page.reload();

  await expect(page.getByText('1 item')).toBeVisible();

  const summary = page.getByRole('complementary', {
    name: 'Cart summary',
  });

  await expect(summary.getByText('$49.99')).toBeVisible();
});

test('switches between dark and light themes', async ({ page }) => {
  const toggle = page.getByRole('button', {
    name: 'Toggle theme',
  });

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await toggle.click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await toggle.click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('preserves theme after reload', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Toggle theme',
    })
    .click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.reload();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('searches for products', async ({ page }) => {
  await page.getByRole('searchbox').fill('headphones');

  await expect(page.getByText('Wireless Headphones')).toBeVisible();

  await expect(page.getByText('Black Jacket')).toHaveCount(0);
});

test('filters products by category', async ({ page }) => {
  await page.getByRole('combobox').selectOption('clothing');

  await expect(page.getByText('Black Jacket')).toBeVisible();

  await expect(page.getByText('Wireless Headphones')).toHaveCount(0);
});

test('clears the entire cart', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'Add to cart',
    })
    .first()
    .click();

  await page
    .getByRole('link', {
      name: /view cart/iu,
    })
    .click();

  await page
    .getByRole('button', {
      name: 'Clear cart',
    })
    .click();

  await expect(page.getByText('Your cart is empty')).toBeVisible();

  await page.reload();

  await expect(page.getByText('Your cart is empty')).toBeVisible();
});

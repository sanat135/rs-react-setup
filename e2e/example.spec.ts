import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
  origin: { name: 'Earth' },
  location: { name: 'Citadel of Ricks' },
  episode: ['episode-1', 'episode-2'],
};

const morty = {
  ...rick,
  id: 2,
  name: 'Morty Smith',
  origin: { name: 'Earth C-137' },
};

function createResponse(characters: (typeof rick)[], pages: number) {
  return {
    info: {
      count: pages === 2 ? 2 : characters.length,
      pages,
      next: null,
      prev: null,
    },
    results: characters,
  };
}

async function mockApi(page: Page) {
  await page.route('https://rickandmortyapi.com/api/character**', (route) => {
    const url = new URL(route.request().url());
    const search = url.searchParams.get('name')?.toLowerCase();
    const currentPage = url.searchParams.get('page');

    if (url.pathname.endsWith('/character/1')) {
      return route.fulfill({ json: rick });
    }

    if (url.pathname.endsWith('/character/2')) {
      return route.fulfill({ json: morty });
    }

    if (url.pathname.endsWith('/character/99999')) {
      return route.fulfill({ status: 404, json: {} });
    }

    if (search === 'unknowncharacter') {
      return route.fulfill({ status: 404, json: {} });
    }

    if (search === 'morty') {
      return route.fulfill({ json: createResponse([morty], 1) });
    }

    if (search === 'rick') {
      return route.fulfill({ json: createResponse([rick], 1) });
    }

    const characters = currentPage === '2' ? [morty] : [rick];

    return route.fulfill({ json: createResponse(characters, 2) });
  });
}

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('opens the character catalog', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\?page=1$/u);

  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();

  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('navigates between pages', async ({ page }) => {
  await page.goto('/?page=1');

  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.getByRole('button', { name: /next/iu }).click();

  await expect(page).toHaveURL(/\?page=2$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();

  await page.getByRole('button', { name: /previous/iu }).click();

  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('supports browser Back and Forward', async ({ page }) => {
  await page.goto('/?page=1');

  await page.getByRole('button', { name: /next/iu }).click();

  await expect(page).toHaveURL(/\?page=2$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.goForward();

  await expect(page).toHaveURL(/\?page=2$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();
});

test('opens and closes character details', async ({ page }) => {
  await page.goto('/?page=1');

  await page.getByText('Rick Sanchez').click();

  await expect(page).toHaveURL(/\/character\/1\?page=1$/u);

  const panel = page.getByRole('complementary', {
    name: 'Character details',
  });

  await expect(panel).toBeVisible();
  await expect(panel.getByText('Earth', { exact: true })).toBeVisible();
  await expect(panel.getByText('Male')).toBeVisible();

  await page.getByRole('button', { name: 'Close details' }).click();

  await expect(panel).not.toBeVisible();
  await expect(page).toHaveURL(/\/\?page=1$/u);
});

test('searches characters and resets pagination', async ({ page }) => {
  await page.goto('/?page=2');

  await expect(page.getByText('Morty Smith')).toBeVisible();

  await page.getByRole('searchbox').fill('Rick');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\?page=1&search=Rick$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByText('Morty Smith')).not.toBeVisible();
});

test('clears the search', async ({ page }) => {
  await page.goto('/?page=1&search=Morty');

  await expect(page.getByText('Morty Smith')).toBeVisible();

  await page.getByRole('button', { name: 'Clear' }).click();

  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('preserves search when closing details', async ({ page }) => {
  await page.goto('/?page=1&search=Morty');

  await page.getByText('Morty Smith').click();

  await expect(page).toHaveURL(/\/character\/2\?page=1&search=Morty$/u);

  await page.getByRole('button', { name: 'Close details' }).click();

  await expect(page).toHaveURL(/\/\?page=1&search=Morty$/u);
  await expect(page.getByRole('searchbox')).toHaveValue('Morty');
});

test('restores details after page reload', async ({ page }) => {
  await page.goto('/character/2?page=1&search=Morty');

  const panel = page.getByRole('complementary', {
    name: 'Character details',
  });

  await expect(panel.getByText('Morty Smith')).toBeVisible();

  await page.reload();

  await expect(panel.getByText('Morty Smith')).toBeVisible();
  await expect(page.getByRole('searchbox')).toHaveValue('Morty');
});

test('opens the About page', async ({ page }) => {
  await page.goto('/?page=1');

  await page.getByRole('link', { name: 'About' }).click();

  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByText('Sanat Balken')).toBeVisible();

  await expect(page.getByRole('link', { name: 'RS School React Course' })).toBeVisible();
});

test('displays the 404 page', async ({ page }) => {
  await page.goto('/unknown-route');

  await expect(page.getByText('404')).toBeVisible();
  await expect(page.getByText('Page not found')).toBeVisible();

  await page.getByRole('link', { name: 'Back to catalog' }).click();

  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('normalizes invalid page parameters', async ({ page }) => {
  await page.goto('/?page=abc');

  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('shows empty search results', async ({ page }) => {
  await page.goto('/?page=1');

  await page.getByRole('searchbox').fill('unknowncharacter');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByText('No characters found')).toBeVisible();
});

test('handles a nonexistent character', async ({ page }) => {
  await page.goto('/character/99999?page=1');

  await expect(page.getByText('Character not found.')).toBeVisible();

  await page.getByRole('button', { name: 'Close details' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
});

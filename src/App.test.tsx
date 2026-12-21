import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  image: 'https://example.com/rick.png',
  origin: { name: 'Earth' },
  location: { name: 'Citadel of Ricks' },
  episode: ['episode-1', 'episode-2'],
};

const charactersResponse = {
  info: {
    count: 40,
    pages: 2,
    next: 'page-2',
    prev: null,
  },
  results: [character],
};

function mockResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(path = '/?page=1') {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

function waitForCharacter() {
  return screen.findByText('Rick Sanchez');
}

function mockStatus(status: number) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(mockResponse({}, status))),
  );
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      const data = url.includes('/character/1') ? character : charactersResponse;
      return Promise.resolve(mockResponse(data));
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

describe('Application layout', () => {
  it('renders the main heading', async () => {
    renderApp();
    expect(screen.getByText('Character Catalog')).toBeInTheDocument();
    await waitForCharacter();
  });

  it('renders navigation links', async () => {
    renderApp();
    expect(screen.getByRole('link', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
    await waitForCharacter();
  });

  it('renders character information', async () => {
    renderApp();
    expect(await waitForCharacter()).toBeInTheDocument();
    expect(screen.getByText('Citadel of Ricks')).toBeInTheDocument();
    expect(screen.getByText('40 characters found')).toBeInTheDocument();
  });
});

describe('Application routing', () => {
  it('opens the About page', async () => {
    const user = userEvent.setup();
    renderApp();
    await waitForCharacter();
    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByText('Sanat Balken')).toBeInTheDocument();
    expect(screen.getByText('GitHub Profile')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/about');
  });

  it('renders the 404 page', () => {
    renderApp('/unknown-page');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });

  it('returns to the catalog from 404', async () => {
    const user = userEvent.setup();
    renderApp('/unknown-page');
    await user.click(screen.getByText('Back to catalog'));
    expect(await waitForCharacter()).toBeInTheDocument();
    expect(window.location.search).toBe('?page=1');
  });
});

describe('Page validation', () => {
  it('redirects when page is missing', async () => {
    renderApp('/');
    await waitForCharacter();
    expect(window.location.search).toBe('?page=1');
  });

  it.each(['abc', '0', '-3', '1.5'])('normalizes invalid page %s', async (page) => {
    renderApp(`/?page=${page}`);
    await waitForCharacter();
    expect(window.location.search).toBe('?page=1');
  });
});

describe('Character search', () => {
  it('updates search and resets pagination', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2');
    await waitForCharacter();

    await user.type(screen.getByRole('searchbox'), 'Rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    const params = new URLSearchParams(window.location.search);
    expect(params.get('search')).toBe('Rick');
    expect(params.get('page')).toBe('1');
    await waitForCharacter();
  });

  it('clears the search', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2&search=Rick');
    await waitForCharacter();

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(window.location.search).toBe('?page=1');
    await waitForCharacter();
  });

  it('removes an empty search parameter', async () => {
    const user = userEvent.setup();
    renderApp('/?page=1&search=Rick');
    await waitForCharacter();

    await user.clear(screen.getByRole('searchbox'));
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(window.location.search).toBe('?page=1');
    await waitForCharacter();
  });
});

describe('Pagination', () => {
  it('disables Previous on the first page', async () => {
    renderApp();
    await waitForCharacter();
    expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();
  });

  it('opens the next page', async () => {
    const user = userEvent.setup();
    renderApp();
    await waitForCharacter();

    await user.click(screen.getByRole('button', { name: /next/iu }));
    expect(window.location.search).toBe('?page=2');
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/iu })).toBeDisabled();
  });

  it('opens the previous page', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2');
    await waitForCharacter();

    await user.click(screen.getByRole('button', { name: /previous/iu }));
    expect(window.location.search).toBe('?page=1');
    await waitForCharacter();
  });
});

describe('Character details', () => {
  it('opens character details', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await waitForCharacter());

    expect(await screen.findByText('Earth')).toBeInTheDocument();
    expect(screen.getByText('Male')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/character/1');
  });

  it('closes details and preserves search', async () => {
    const user = userEvent.setup();
    renderApp('/character/1?page=2&search=Rick');
    await screen.findByText('Earth');

    await user.click(screen.getByRole('button', { name: 'Close details' }));
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('?page=2&search=Rick');
    expect(screen.queryByText('Character details')).not.toBeInTheDocument();
  });

  it('handles an invalid character ID', async () => {
    renderApp('/character/abc?page=1');
    expect(await screen.findByText('Invalid character ID.')).toBeInTheDocument();
  });
});

describe('Loading and error handling', () => {
  it('shows a loading indicator', async () => {
    renderApp();
    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
    await waitForCharacter();
  });

  it('shows an empty result', async () => {
    mockStatus(404);
    renderApp();
    expect(await screen.findByText('No characters found')).toBeInTheDocument();
  });

  it('handles server errors', async () => {
    mockStatus(500);
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to load characters. Please try again.',
    );
  });

  it('handles network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
  });
});

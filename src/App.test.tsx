import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders the shop and loads products', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([]),
      }),
    );

    render(<App />);

    expect(
      screen.getByRole('heading', {
        name: /discover your style/iu,
      }),
    ).toBeInTheDocument();

    expect(await screen.findByText('No products found.')).toBeInTheDocument();
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SearchBar } from './SearchBar';

afterEach(() => {
  cleanup();
});

describe('SearchBar input', () => {
  it('renders the search input', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('textbox')).toBeTruthy();
  });

  it('renders the search button', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy();
  });

  it('disables the search button initially', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Search' })).toHaveProperty('disabled', true);
  });

  it('enables the button when a city is entered', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Dubai' },
    });

    expect(screen.getByRole('button', { name: 'Search' })).toHaveProperty('disabled', false);
  });

  it('disables the button for whitespace', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '   ' },
    });

    expect(screen.getByRole('button', { name: 'Search' })).toHaveProperty('disabled', true);
  });
});

describe('SearchBar submission', () => {
  it('searches with metric units by default', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Dubai' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('Dubai', 'metric');
  });

  it('trims the city name', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '  London  ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('London', 'metric');
  });

  it('does not search with an empty input', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});

describe('SearchBar temperature units', () => {
  it('allows switching to imperial units', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Astana' },
    });

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'imperial' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('Astana', 'imperial');
  });

  it('allows switching back to metric units', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    const select = screen.getByRole('combobox');

    fireEvent.change(select, {
      target: { value: 'imperial' },
    });

    fireEvent.change(select, {
      target: { value: 'metric' },
    });

    expect(select).toHaveProperty('value', 'metric');
  });
});

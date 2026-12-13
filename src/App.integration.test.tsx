import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';
import { searchCity, getCurrentWeather } from './services/weatherApi';

vi.mock('./services/weatherApi', () => ({
  searchCity: vi.fn(),
  getCurrentWeather: vi.fn(),
}));

const city = {
  name: 'Dubai',
  latitude: 25.2,
  longitude: 55.27,
};

const weather = {
  current: {
    temperature_2m: 25,
    weather_code: 0,
  },
};

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();

  vi.mocked(searchCity).mockResolvedValue(city);
  vi.mocked(getCurrentWeather).mockResolvedValue(weather);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function searchForCity(name: string) {
  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: name },
  });

  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
}

async function saveDubai() {
  searchForCity('Dubai');

  const button = await screen.findByRole('button', {
    name: '+ Save location',
  });

  fireEvent.click(button);
}

describe('App weather search', () => {
  it('displays weather after a successful search', async () => {
    render(<App />);

    searchForCity('Dubai');

    expect(await screen.findByText('25.0 °C')).toBeTruthy();
    expect(screen.getByText('Dubai')).toBeTruthy();
    expect(screen.getByText('Clear')).toBeTruthy();

    expect(searchCity).toHaveBeenCalledTimes(1);
    expect(getCurrentWeather).toHaveBeenCalledTimes(1);
  });

  it('displays Fahrenheit temperature', async () => {
    render(<App />);

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'imperial' },
    });

    searchForCity('Dubai');

    expect(await screen.findByText('77.0 °F')).toBeTruthy();
  });

  it('displays a loading indicator', () => {
    vi.mocked(searchCity).mockReturnValueOnce(new Promise(() => {}));

    render(<App />);

    searchForCity('Dubai');

    expect(screen.getByText('Loading weather...')).toBeTruthy();
  });

  it('does not request weather before searching', () => {
    render(<App />);

    expect(searchCity).not.toHaveBeenCalled();
    expect(getCurrentWeather).not.toHaveBeenCalled();
  });
});

describe('App error handling', () => {
  it('displays an error for an unknown city', async () => {
    vi.mocked(searchCity).mockRejectedValueOnce(new Error('City not found.'));

    render(<App />);

    searchForCity('Unknown');

    expect(await screen.findByText('City not found.')).toBeTruthy();
    expect(getCurrentWeather).not.toHaveBeenCalled();
  });

  it('displays weather API errors', async () => {
    vi.mocked(getCurrentWeather).mockRejectedValueOnce(new Error('Network error'));

    render(<App />);

    searchForCity('Dubai');

    expect(await screen.findByText('Network error')).toBeTruthy();
  });

  it('handles unexpected rejection values', async () => {
    vi.mocked(searchCity).mockRejectedValueOnce(null);

    render(<App />);

    searchForCity('Dubai');

    expect(await screen.findByText('Failed to load weather.')).toBeTruthy();
  });

  it('recovers after a failed search', async () => {
    vi.mocked(searchCity).mockRejectedValueOnce(new Error('City not found.'));

    render(<App />);

    searchForCity('Unknown');

    await screen.findByRole('alert');

    searchForCity('Dubai');

    expect(await screen.findByText('25.0 °C')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('App saved locations', () => {
  it('saves a location', async () => {
    render(<App />);

    await saveDubai();

    expect(screen.getByText('Saved locations')).toBeTruthy();
    expect(screen.getByText('✓ Saved')).toBeTruthy();
  });

  it('prevents duplicate saving', async () => {
    render(<App />);

    await saveDubai();

    expect(screen.getByRole('button', { name: '✓ Saved' })).toHaveProperty('disabled', true);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('stores locations in localStorage', async () => {
    render(<App />);

    await saveDubai();

    await waitFor(() => {
      expect(localStorage.getItem('weather-locations')).toContain('Dubai');
    });
  });

  it('removes a saved location', async () => {
    render(<App />);

    await saveDubai();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Dubai' }));

    expect(screen.queryByText('Saved locations')).toBeNull();
    expect(screen.getByText('+ Save location')).toBeTruthy();
    expect(localStorage.getItem('weather-locations')).toBe('[]');
  });
});

describe('App location persistence', () => {
  it('restores saved cities after remounting', async () => {
    const { unmount } = render(<App />);

    await saveDubai();

    unmount();

    render(<App />);

    expect(screen.getByText('Dubai')).toBeTruthy();
    expect(screen.getByText('Saved locations')).toBeTruthy();

    await waitFor(() => {
      expect(screen.queryByText('Updating...')).toBeNull();
    });
  });

  it('updates a saved location independently', async () => {
    render(<App />);

    await saveDubai();

    vi.mocked(getCurrentWeather).mockResolvedValueOnce({
      current: {
        temperature_2m: 32,
        weather_code: 3,
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Dubai' }));

    expect(await screen.findByText('32.0 °C')).toBeTruthy();
    expect(screen.getByText('Cloudy')).toBeTruthy();
    expect(screen.getByText('25.0 °C')).toBeTruthy();
  });
});

describe('App request cancellation', () => {
  it('aborts an unfinished search on unmount', () => {
    vi.mocked(searchCity).mockReturnValueOnce(new Promise(() => {}));

    const { unmount } = render(<App />);

    searchForCity('Dubai');

    const signal = vi.mocked(searchCity).mock.calls[0]?.[1];

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SavedLocationCard } from './SavedLocationCard';
import { getCurrentWeather } from '../services/weatherApi';
import type { SavedLocation } from '../types/weather';

vi.mock('../services/weatherApi', () => ({
  getCurrentWeather: vi.fn(),
}));

const location: SavedLocation = {
  id: '1',
  name: 'Dubai',
  latitude: 25.2,
  longitude: 55.27,
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 25,
    code: 0,
    fetchedAt: 1000,
  },
};

const mockWeather = {
  current: {
    temperature_2m: 30,
    weather_code: 3,
  },
};

function renderCard(city: SavedLocation = location, refreshOnMount = false) {
  const onRemove = vi.fn();
  const onUpdate = vi.fn();

  const view = render(
    <SavedLocationCard
      location={city}
      onRemove={onRemove}
      onUpdate={onUpdate}
      refreshOnMount={refreshOnMount}
    />,
  );

  return { onRemove, onUpdate, ...view };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);
});

afterEach(() => {
  cleanup();
});

describe('SavedLocationCard rendering', () => {
  it('displays the city name', () => {
    renderCard();

    expect(screen.getByText('Dubai')).toBeTruthy();
  });

  it('displays Celsius temperature', () => {
    renderCard();

    expect(screen.getByText('25.0 °C')).toBeTruthy();
  });

  it('displays Fahrenheit temperature', () => {
    renderCard({
      ...location,
      units: 'imperial',
    });

    expect(screen.getByText('77.0 °F')).toBeTruthy();
  });

  it('displays the weather description', () => {
    renderCard();

    expect(screen.getByText('Clear')).toBeTruthy();
  });

  it('displays the last update time', () => {
    renderCard();

    expect(screen.getByText(/Updated at/iu)).toBeTruthy();
  });

  it('handles missing weather data', () => {
    const city: SavedLocation = {
      id: '2',
      name: 'Astana',
      latitude: 51.18,
      longitude: 71.44,
      units: 'metric',
      status: 'idle',
    };

    renderCard(city);

    expect(screen.getByText('—')).toBeTruthy();
  });
});

describe('SavedLocationCard actions', () => {
  it('removes a saved city', () => {
    const { onRemove } = renderCard();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Dubai' }));

    expect(onRemove).toHaveBeenCalledWith('1');
  });

  it('does not refresh immediately when disabled', () => {
    renderCard();

    expect(getCurrentWeather).not.toHaveBeenCalled();
  });

  it('refreshes weather automatically', async () => {
    const { onUpdate } = renderCard(location, true);

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledTimes(1);
    });

    expect(getCurrentWeather).toHaveBeenCalledTimes(1);
  });

  it('refreshes weather manually', async () => {
    const { onUpdate } = renderCard();

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Dubai' }));

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: '1',
          status: 'success',
          weather: expect.objectContaining({
            tempC: 30,
            code: 3,
          }),
        }),
      );
    });
  });
});

describe('SavedLocationCard error handling', () => {
  it('displays an error when refresh fails', async () => {
    vi.mocked(getCurrentWeather).mockRejectedValueOnce(new Error('Network error'));

    renderCard(location, true);

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'Failed to update weather.',
    );
  });

  it('allows retrying after an error', async () => {
    vi.mocked(getCurrentWeather).mockRejectedValueOnce(new Error('Network error'));

    const { onUpdate } = renderCard(location, true);

    await screen.findByRole('alert');

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Dubai' }));

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('aborts a pending request on unmount', () => {
    vi.mocked(getCurrentWeather).mockReturnValueOnce(new Promise(() => {}));

    const { unmount } = renderCard(location, true);

    const signal = vi.mocked(getCurrentWeather).mock.calls[0]?.[2];

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});

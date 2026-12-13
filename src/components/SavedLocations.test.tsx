import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SavedLocations } from './SavedLocations';
import type { SavedLocation } from '../types/weather';

vi.mock('../services/weatherApi', () => ({
  getCurrentWeather: vi.fn(),
}));

const cities: SavedLocation[] = [
  {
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
  },
  {
    id: '2',
    name: 'Astana',
    latitude: 51.18,
    longitude: 71.44,
    units: 'metric',
    status: 'success',
    weather: {
      tempC: -10,
      code: 71,
      fetchedAt: 2000,
    },
  },
];

function renderLocations(locations: SavedLocation[]) {
  const onRemove = vi.fn();
  const onUpdate = vi.fn();

  render(
    <SavedLocations
      locations={locations}
      onRemove={onRemove}
      onUpdate={onUpdate}
      initialLocations={new Set<SavedLocation>()}
    />,
  );

  return { onRemove, onUpdate };
}

afterEach(() => {
  cleanup();
});

describe('SavedLocations', () => {
  it('does not render an empty list', () => {
    renderLocations([]);

    expect(screen.queryByText('Saved locations')).toBeNull();
  });

  it('renders the section heading', () => {
    renderLocations(cities);

    expect(screen.getByText('Saved locations')).toBeTruthy();
  });

  it('renders all saved cities', () => {
    renderLocations(cities);

    expect(screen.getByText('Dubai')).toBeTruthy();
    expect(screen.getByText('Astana')).toBeTruthy();
  });

  it('renders the correct number of cards', () => {
    renderLocations(cities);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders different weather conditions', () => {
    renderLocations(cities);

    expect(screen.getByText('Clear')).toBeTruthy();
    expect(screen.getByText('Snow')).toBeTruthy();
  });

  it('renders correct temperatures', () => {
    renderLocations(cities);

    expect(screen.getByText('25.0 °C')).toBeTruthy();
    expect(screen.getByText('-10.0 °C')).toBeTruthy();
  });

  it('removes only the selected city', () => {
    const { onRemove } = renderLocations(cities);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Astana' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith('2');
  });
});

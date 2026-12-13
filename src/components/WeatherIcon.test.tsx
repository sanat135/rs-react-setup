import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { WeatherIcon } from './WeatherIcon';

afterEach(() => {
  cleanup();
});

describe('WeatherIcon', () => {
  it.each([
    [0, 'Clear'],
    [1, 'Clear'],
    [2, 'Partly cloudy'],
    [3, 'Cloudy'],
    [45, 'Fog'],
    [48, 'Fog'],
    [51, 'Rain'],
    [53, 'Rain'],
    [55, 'Rain'],
    [56, 'Rain'],
    [57, 'Rain'],
    [61, 'Rain'],
    [63, 'Rain'],
    [65, 'Rain'],
    [66, 'Rain'],
    [67, 'Rain'],
    [71, 'Snow'],
    [73, 'Snow'],
    [75, 'Snow'],
    [77, 'Snow'],
    [80, 'Rain'],
    [81, 'Rain'],
    [82, 'Rain'],
    [85, 'Snow'],
    [86, 'Snow'],
    [95, 'Thunderstorm'],
    [96, 'Thunderstorm'],
    [99, 'Thunderstorm'],
    [999, 'Unknown'],
  ] as const)('renders weather code %i as %s', (code, description) => {
    render(<WeatherIcon code={code} />);

    expect(screen.getByText(description)).toBeTruthy();
  });
});

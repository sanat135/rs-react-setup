import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCurrentWeather, searchCity } from './weatherApi';

const fetchMock = vi.fn<typeof fetch>();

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
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('searchCity', () => {
  it('returns a matching city', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ results: [city] }));

    const result = await searchCity('Dubai');

    expect(result).toEqual(city);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('handles an empty results array', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ results: [] }));

    await expect(searchCity('Unknown')).rejects.toThrow('City not found.');
  });

  it('handles missing results', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));

    await expect(searchCity('Unknown')).rejects.toThrow();
  });

  it('handles unsuccessful responses', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

    await expect(searchCity('Dubai')).rejects.toThrow();
  });

  it('handles network errors', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network error'));

    await expect(searchCity('Dubai')).rejects.toThrow('Network error');
  });
});

describe('getCurrentWeather', () => {
  it('returns current weather', async () => {
    fetchMock.mockResolvedValueOnce(Response.json(weather));

    const result = await getCurrentWeather(25.2, 55.27);

    expect(result).toEqual(weather);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('handles unsuccessful responses', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));

    await expect(getCurrentWeather(25.2, 55.27)).rejects.toThrow();
  });

  it('handles network errors', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network error'));

    await expect(getCurrentWeather(25.2, 55.27)).rejects.toThrow('Network error');
  });

  it('passes the abort signal to fetch', async () => {
    const controller = new AbortController();

    fetchMock.mockResolvedValueOnce(Response.json(weather));

    await getCurrentWeather(25.2, 55.27, controller.signal);

    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
  });

  it('supports negative temperatures', async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        current: {
          temperature_2m: -15,
          weather_code: 71,
        },
      }),
    );

    const result = await getCurrentWeather(51.18, 71.44);

    expect(result.current.temperature_2m).toBe(-15);
    expect(result.current.weather_code).toBe(71);
  });
});

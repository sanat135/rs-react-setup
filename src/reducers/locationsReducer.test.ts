import { describe, expect, it } from 'vitest';
import { locationsReducer } from './locationsReducer';
import type { SavedLocation } from '../types/weather';

const dubai: SavedLocation = {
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

const astana: SavedLocation = {
  id: '2',
  name: 'Astana',
  latitude: 51.18,
  longitude: 71.44,
  units: 'metric',
  status: 'success',
};

describe('locationsReducer: adding locations', () => {
  it('adds a new location', () => {
    const result = locationsReducer([], {
      type: 'ADD_LOCATION',
      payload: dubai,
    });

    expect(result).toEqual([dubai]);
  });

  it('prevents duplicate locations', () => {
    const state = [dubai];

    const result = locationsReducer(state, {
      type: 'ADD_LOCATION',
      payload: dubai,
    });

    expect(result).toHaveLength(1);
    expect(result).toBe(state);
  });

  it('adds multiple different locations', () => {
    const result = locationsReducer([dubai], {
      type: 'ADD_LOCATION',
      payload: astana,
    });

    expect(result).toEqual([dubai, astana]);
  });

  it('does not mutate the original state', () => {
    const state = [dubai];

    locationsReducer(state, {
      type: 'ADD_LOCATION',
      payload: astana,
    });

    expect(state).toEqual([dubai]);
  });
});

describe('locationsReducer: removing locations', () => {
  it('removes an existing location', () => {
    const result = locationsReducer([dubai, astana], {
      type: 'REMOVE_LOCATION',
      payload: '1',
    });

    expect(result).toEqual([astana]);
  });

  it('handles a missing location', () => {
    const result = locationsReducer([dubai], {
      type: 'REMOVE_LOCATION',
      payload: '999',
    });

    expect(result).toEqual([dubai]);
  });

  it('handles an empty list', () => {
    const result = locationsReducer([], {
      type: 'REMOVE_LOCATION',
      payload: '1',
    });

    expect(result).toEqual([]);
  });
});

describe('locationsReducer: updating locations', () => {
  it('updates weather for a selected location', () => {
    const updated: SavedLocation = {
      ...dubai,
      weather: {
        tempC: 32,
        code: 2,
        fetchedAt: 2000,
      },
    };

    const result = locationsReducer([dubai, astana], {
      type: 'UPDATE_LOCATION',
      payload: updated,
    });

    expect(result[0]?.weather?.tempC).toBe(32);
    expect(result[1]).toEqual(astana);
    expect(dubai.weather?.tempC).toBe(25);
  });

  it('does not add an unknown location during update', () => {
    const result = locationsReducer([dubai], {
      type: 'UPDATE_LOCATION',
      payload: astana,
    });

    expect(result).toEqual([dubai]);
  });

  it('restores saved locations', () => {
    const result = locationsReducer([], {
      type: 'SET_LOCATIONS',
      payload: [dubai, astana],
    });

    expect(result).toEqual([dubai, astana]);
  });
});

import type { SavedLocation } from '../types/weather';

export type LocationsAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: string }
  | { type: 'UPDATE_LOCATION'; payload: SavedLocation }
  | { type: 'SET_LOCATIONS'; payload: SavedLocation[] };

export function locationsReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION': {
      const exists = state.some((location) => location.id === action.payload.id);

      if (exists) return state;

      return [...state, action.payload];
    }

    case 'REMOVE_LOCATION':
      return state.filter((location) => location.id !== action.payload);

    case 'UPDATE_LOCATION':
      return state.map((location) =>
        location.id === action.payload.id ? action.payload : location,
      );

    case 'SET_LOCATIONS':
      return action.payload;

    default:
      return state;
  }
}

import { useState } from 'react';
import type { Units } from '../types/weather';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}
export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (city.trim()) {
          onSearch(city.trim(), units);
        }
      }}
    >
      <input
        type="text"
        placeholder="Search city..."
        value={city}
        onChange={(event) => setCity(event.target.value)}
      />
      <select
        aria-label="Temperature units"
        value={units}
        onChange={(event) => setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric')}
      >
        <option value="metric">°C</option>
        <option value="imperial">°F</option>
      </select>

      <button type="submit" disabled={!city.trim()}>
        Search
      </button>
    </form>
  );
}

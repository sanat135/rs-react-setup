import { useEffect, useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types/weather';
import { searchCity, getCurrentWeather } from './services/weatherApi';
import './styles.css';

interface WeatherActions {
  setTemperature: (value: number | null) => void;
  setLoading: (value: boolean) => void;
  setError: (value: string | null) => void;
}

interface SearchParams {
  city: string;
  units: Units;
}

async function loadWeather(
  city: string,
  signal: AbortSignal,
  { setTemperature, setLoading, setError }: WeatherActions,
) {
  setLoading(true);
  setError(null);
  setTemperature(null);

  try {
    const location = await searchCity(city, signal);

    const weather = await getCurrentWeather(location.latitude, location.longitude, signal);

    if (!signal.aborted) {
      setTemperature(weather.current.temperature_2m);
    }
  } catch (err) {
    if (!signal.aborted) {
      setError(err instanceof Error ? err.message : 'Failed to load weather.');
    }
  } finally {
    if (!signal.aborted) {
      setLoading(false);
    }
  }
}

function formatTemperature(temperature: number, units: Units): string {
  return units === 'metric'
    ? `${temperature.toFixed(1)} °C`
    : `${((temperature * 9) / 5 + 32).toFixed(1)} °F`;
}

export function App() {
  const [search, setSearch] = useState<SearchParams | null>(null);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!search) return;

    const controller = new AbortController();

    void loadWeather(search.city, controller.signal, {
      setTemperature,
      setLoading,
      setError,
    });

    return () => controller.abort();
  }, [search]);

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar
        onSearch={(city, units) => {
          setSearch({ city, units });
        }}
      />

      {loading && <output>Loading weather...</output>}

      {error && <p role="alert">{error}</p>}

      {search && temperature !== null && !loading && !error && (
        <div className="weather-card">
          <h2 className="weather-city">{search.city}</h2>

          <p className="weather-temperature">{formatTemperature(temperature, search.units)}</p>

          <p className="weather-description">Current temperature</p>
        </div>
      )}
    </main>
  );
}

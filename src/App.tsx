import { useEffect, useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherIcon } from './components/WeatherIcon';
import type { Units } from './types/weather';
import { searchCity, getCurrentWeather } from './services/weatherApi';
import './styles.css';

interface WeatherResult {
  city: string;
  temperature: number;
  code: number;
}
interface WeatherActions {
  setWeather: (value: WeatherResult | null) => void;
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
  { setWeather, setLoading, setError }: WeatherActions,
) {
  setLoading(true);
  setError(null);
  setWeather(null);

  try {
    const location = await searchCity(city, signal);

    const weather = await getCurrentWeather(location.latitude, location.longitude, signal);

    if (!signal.aborted) {
      setWeather({
        city: location.name,
        temperature: weather.current.temperature_2m,
        code: weather.current.weather_code,
      });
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

interface WeatherCardProps {
  weather: WeatherResult;
  units: Units;
}

function WeatherCard({ weather, units }: WeatherCardProps) {
  return (
    <div className="weather-card">
      <h2 className="weather-city">{weather.city}</h2>

      <WeatherIcon code={weather.code} />

      <p className="weather-temperature">{formatTemperature(weather.temperature, units)}</p>

      <p className="weather-description">Current temperature</p>
    </div>
  );
}

export function App() {
  const [search, setSearch] = useState<SearchParams | null>(null);
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!search) return;

    const controller = new AbortController();

    void loadWeather(search.city, controller.signal, {
      setWeather,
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
          setWeather(null);
          setSearch({ city, units });
        }}
      />

      {loading && <output>Loading weather...</output>}

      {error && <p role="alert">{error}</p>}

      {weather && search && !loading && !error && (
        <WeatherCard weather={weather} units={search.units} />
      )}
    </main>
  );
}

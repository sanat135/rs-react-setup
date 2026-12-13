import { useCallback, useEffect, useReducer, useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { locationsReducer } from './reducers/locationsReducer';
import type { SavedLocation } from './types/weather';
import { SearchBar } from './components/SearchBar';
import { WeatherIcon } from './components/WeatherIcon';
import type { Units } from './types/weather';
import { searchCity, getCurrentWeather } from './services/weatherApi';
import './styles.css';
import { SavedLocations } from './components/SavedLocations';

interface WeatherResult {
  city: string;
  temperature: number;
  code: number;
  latitude: number;
  longitude: number;
  fetchedAt: number;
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
        latitude: location.latitude,
        longitude: location.longitude,
        fetchedAt: Date.now(),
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
  isSaved: boolean;
  onSave: () => void;
}

function WeatherCard({ weather, units, isSaved, onSave }: WeatherCardProps) {
  return (
    <div className="weather-card">
      <h2 className="weather-city">{weather.city}</h2>

      <WeatherIcon code={weather.code} />

      <p className="weather-temperature">{formatTemperature(weather.temperature, units)}</p>

      <p className="weather-description">Current temperature</p>

      <button
        type="button"
        className={isSaved ? 'save-button saved' : 'save-button'}
        disabled={isSaved}
        onClick={onSave}
      >
        {isSaved ? '✓ Saved' : '+ Save location'}
      </button>
    </div>
  );
}

function createSavedLocation(weather: WeatherResult, units: Units): SavedLocation {
  return {
    id: `${weather.latitude}-${weather.longitude}`,
    name: weather.city,
    latitude: weather.latitude,
    longitude: weather.longitude,
    units,
    weather: {
      tempC: weather.temperature,
      code: weather.code,
      fetchedAt: weather.fetchedAt,
    },
    status: 'success',
  };
}

function useSavedLocations() {
  const [initialLocations, saveLocations] = useLocalStorage<SavedLocation[]>(
    'weather-locations',
    [],
  );

  const [locations, dispatch] = useReducer(locationsReducer, initialLocations);

  const [initialSet] = useState(() => new Set(initialLocations));

  useEffect(() => {
    saveLocations(locations);
  }, [locations, saveLocations]);

  function addLocation(weather: WeatherResult, units: Units) {
    dispatch({
      type: 'ADD_LOCATION',
      payload: createSavedLocation(weather, units),
    });
  }

  function removeLocation(id: string) {
    dispatch({
      type: 'REMOVE_LOCATION',
      payload: id,
    });
  }

  const updateLocation = useCallback((location: SavedLocation) => {
    dispatch({
      type: 'UPDATE_LOCATION',
      payload: location,
    });
  }, []);

  return {
    locations,
    addLocation,
    removeLocation,
    updateLocation,
    initialLocations: initialSet,
  };
}

function useWeatherSearch() {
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

  function handleSearch(city: string, units: Units) {
    setWeather(null);
    setSearch({ city, units });
  }

  return {
    search,
    weather,
    loading,
    error,
    handleSearch,
  };
}

function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Weather Dashboard: test render error');
  }

  return (
    <button type="button" className="error-trigger" onClick={() => setShouldThrow(true)}>
      Throw error
    </button>
  );
}

export function App() {
  const { search, weather, loading, error, handleSearch } = useWeatherSearch();
  const saved = useSavedLocations();

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={handleSearch} />

      {loading && <output>Loading weather...</output>}

      {error && <p role="alert">{error}</p>}

      {weather && search && !loading && !error && (
        <WeatherCard
          weather={weather}
          units={search.units}
          isSaved={saved.locations.some(
            (item) => item.id === `${weather.latitude}-${weather.longitude}`,
          )}
          onSave={() => saved.addLocation(weather, search.units)}
        />
      )}

      <SavedLocations
        locations={saved.locations}
        onRemove={saved.removeLocation}
        onUpdate={saved.updateLocation}
        initialLocations={saved.initialLocations}
      />

      <ErrorTrigger />
    </main>
  );
}

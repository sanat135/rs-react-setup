import { useEffect, useState } from 'react';
import type { SavedLocation } from '../types/weather';
import { getCurrentWeather } from '../services/weatherApi';
import { WeatherIcon } from './WeatherIcon';

interface SavedLocationCardProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onUpdate: (location: SavedLocation) => void;
  refreshOnMount: boolean;
}

function getTemperature(location: SavedLocation): string {
  if (!location.weather) return '—';

  const temperature = location.weather.tempC;

  return location.units === 'metric'
    ? `${temperature.toFixed(1)} °C`
    : `${((temperature * 9) / 5 + 32).toFixed(1)} °F`;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

async function fetchUpdatedLocation(
  location: SavedLocation,
  signal: AbortSignal,
): Promise<SavedLocation> {
  const data = await getCurrentWeather(location.latitude, location.longitude, signal);

  return {
    ...location,
    weather: {
      tempC: data.current.temperature_2m,
      code: data.current.weather_code,
      fetchedAt: Date.now(),
    },
    status: 'success',
  };
}

function useWeatherRefresh(
  location: SavedLocation,
  onUpdate: (location: SavedLocation) => void,
  refreshOnMount: boolean,
) {
  const [loading, setLoading] = useState(refreshOnMount);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function refreshWeather() {
      try {
        const updated = await fetchUpdatedLocation(location, signal);

        if (!signal.aborted) {
          setLoading(false);
          onUpdate(updated);
        }
      } catch {
        if (!signal.aborted) {
          setError('Failed to update weather.');
          setLoading(false);
        }
      }
    }

    void refreshWeather();

    return () => controller.abort();
  }, [loading, location, onUpdate]);

  function refresh() {
    setError(null);
    setLoading(true);
  }

  return { loading, error, refresh };
}

export function SavedLocationCard({
  location,
  onRemove,
  onUpdate,
  refreshOnMount,
}: SavedLocationCardProps) {
  const { loading, error, refresh } = useWeatherRefresh(location, onUpdate, refreshOnMount);

  return (
    <li className="saved-card">
      <div className="saved-city">
        <h3>{location.name}</h3>

        {location.weather && (
          <p className="updated-time">Updated at {formatTime(location.weather.fetchedAt)}</p>
        )}

        {loading && <output>Updating...</output>}
        {error && <p role="alert">{error}</p>}
      </div>

      {location.weather && <WeatherIcon code={location.weather.code} />}

      <div className="saved-temperature">{getTemperature(location)}</div>

      <div className="saved-actions">
        <button
          type="button"
          className="refresh-button"
          aria-label={`Refresh ${location.name}`}
          disabled={loading}
          onClick={refresh}
        >
          ↻
        </button>

        <button
          type="button"
          className="remove-button"
          aria-label={`Remove ${location.name}`}
          onClick={() => onRemove(location.id)}
        >
          ×
        </button>
      </div>
    </li>
  );
}

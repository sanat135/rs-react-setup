interface City {
  name: string;
  latitude: number;
  longitude: number;
}
interface GeocodingResponse {
  results?: City[];
}
interface WeatherResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}
export async function searchCity(city: string, signal?: AbortSignal): Promise<City> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');

  url.searchParams.set('name', city.trim());
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Failed to search for the city.');
  }
  const data: GeocodingResponse = await response.json();

  const result = data.results?.[0];
  if (!result) {
    throw new Error('City not found.');
  }

  return result;
}
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherResponse> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');

  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('timezone', 'auto');
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error('Failed to fetch weather.');
  }
  const data: WeatherResponse = await response.json();

  return data;
}

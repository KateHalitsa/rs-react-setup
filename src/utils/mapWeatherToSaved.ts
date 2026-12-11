import type { Weather } from '../types/types';

export function mapWeatherToSaved(weather: Weather) {
  return {
    tempC: weather.temperature_2m,
    code: weather.weather_code,
    fetchedAt: Date.now(),
  };
}

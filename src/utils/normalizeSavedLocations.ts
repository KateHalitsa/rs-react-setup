import type { SavedLocation, Units } from '../types/types';

function isUnits(value: unknown): value is Units {
  return value === 'metric' || value === 'imperial';
}

function isValidWeather(value: unknown): value is NonNullable<SavedLocation['weather']> {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const weather = value as Record<string, unknown>;

  return (
    typeof weather.tempC === 'number' &&
    Number.isFinite(weather.tempC) &&
    typeof weather.code === 'number' &&
    Number.isFinite(weather.code) &&
    typeof weather.fetchedAt === 'number' &&
    Number.isFinite(weather.fetchedAt)
  );
}

function isValidSavedLocation(value: unknown): value is SavedLocation {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const location = value as Record<string, unknown>;

  return (
    typeof location.id === 'string' &&
    location.id.length > 0 &&
    typeof location.name === 'string' &&
    location.name.length > 0 &&
    typeof location.latitude === 'number' &&
    Number.isFinite(location.latitude) &&
    typeof location.longitude === 'number' &&
    Number.isFinite(location.longitude) &&
    isUnits(location.units) &&
    (location.weather === undefined || isValidWeather(location.weather))
  );
}

export function normalizeSavedLocations(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter(isValidSavedLocation).map((location) => ({
    id: location.id,
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units: location.units,
    ...(location.weather ? { weather: location.weather } : {}),
    status: location.weather ? 'success' : 'idle',
  }));
}

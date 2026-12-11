import type { SavedLocation, Location, Units, Weather } from '../types/types';
import { mapWeatherToSaved } from './mapWeatherToSaved';

export function mapLocationToSaved(
  location: Location,
  weather: Weather,
  units: Units,
): SavedLocation {
  return {
    id: String(location.id),
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    weather: mapWeatherToSaved(weather),
    units,
    status: 'success',
  };
}

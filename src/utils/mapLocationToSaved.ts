import type { SavedLocation,Location, Units } from "../types/types";

export function mapLocationToSaved(
  location: Location,
  units: Units,
): SavedLocation {
  return {
    id: String(location.id),
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units,
    status: 'idle',
  };
}
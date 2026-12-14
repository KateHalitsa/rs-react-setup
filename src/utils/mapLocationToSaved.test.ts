import { describe, expect, it } from 'vitest';
import type { Location, Weather, Units } from '../types/types';
import { mapLocationToSaved } from './mapLocationToSaved';

describe('mapLocationToSaved', () => {
  it('преобразует Location в SavedLocation', () => {
    const fixedDate = new Date('2026-12-13T12:00:00Z');
    vi.setSystemTime(fixedDate);

    const location: Location = {
      id: 123,
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.5,
      country: 'Belarus',
    };

    const weather: Weather = {
      temperature_2m: -3,
      relative_humidity_2m: 80,
      wind_speed_10m: 12,
      weather_code: 0,
    };

    const units: Units = 'metric';

    const result = mapLocationToSaved(location, weather, units);

    expect(result).toEqual({
      id: '123',
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.5,
      weather: {
        tempC: -3,
        code: 0,
        fetchedAt: fixedDate.getTime(),
      },
      units: 'metric',
      status: 'success',
    });
  });
});

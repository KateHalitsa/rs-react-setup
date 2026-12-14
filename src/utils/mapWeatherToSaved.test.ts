import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Weather } from '../types/types';
import { mapWeatherToSaved } from './mapWeatherToSaved';

describe('mapWeatherToSaved', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('преобразует погоду в сохранённый формат', () => {
    const fixedDate = new Date('2026-12-13T12:00:00Z');

    vi.useFakeTimers();
    vi.setSystemTime(fixedDate);

    const weather: Weather = {
      temperature_2m: -3,
      relative_humidity_2m: 80,
      wind_speed_10m: 12,
      weather_code: 0,
    };

    const result = mapWeatherToSaved(weather);

    expect(result).toEqual({
      tempC: -3,
      code: 0,
      fetchedAt: fixedDate.getTime(),
    });
  });
});

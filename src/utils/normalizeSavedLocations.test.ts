import { describe, expect, it } from 'vitest';
import { normalizeSavedLocations } from './normalizeSavedLocations';

const validLocation = {
  id: '1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.5,
  units: 'metric',
};

const validWeather = {
  tempC: -3,
  code: 0,
  fetchedAt: 1765540000000,
};

describe('normalizeSavedLocations', () => {
  it('возвращает пустой массив, если входные данные не массив', () => {
    expect(normalizeSavedLocations(null)).toEqual([]);
    expect(normalizeSavedLocations({})).toEqual([]);
    expect(normalizeSavedLocations('invalid')).toEqual([]);
  });

  it('отфильтровывает невалидные элементы', () => {
    const raw = [
      validLocation,
      { ...validLocation, id: '' },
      { ...validLocation, name: '' },
      { ...validLocation, latitude: NaN },
      { ...validLocation, longitude: Infinity },
      { ...validLocation, latitude: '53.9' },
      { ...validLocation, units: 'kelvin' },
      { ...validLocation, weather: { tempC: NaN, code: 0, fetchedAt: 123 } },
      { ...validLocation, weather: null },
      null,
      123,
    ];

    const result = normalizeSavedLocations(raw);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('валидная локация без weather получает status idle', () => {
    const result = normalizeSavedLocations([validLocation]);

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('idle');
    expect(result[0]).not.toHaveProperty('weather');
  });

  it('валидная локация с weather получает status success', () => {
    const result = normalizeSavedLocations([{ ...validLocation, weather: validWeather }]);

    expect(result[0].status).toBe('success');
    expect(result[0].weather).toEqual(validWeather);
  });

  it('отбрасывает error из входных данных', () => {
    const result = normalizeSavedLocations([
      {
        ...validLocation,
        status: 'error',
        error: 'Previous error',
      },
    ]);

    expect(result[0].status).toBe('idle');
    expect(result[0]).not.toHaveProperty('error');
  });
});

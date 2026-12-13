import { describe, expect, it } from 'vitest';
import { getWeatherUrl } from './getWeatherUrl';

describe('getWeatherUrl', () => {
  it('добавляет координаты, нужные погодные поля и timezone', () => {
    const url = new URL(getWeatherUrl(53.9, 27.5, 'metric'));

    expect(url.searchParams.get('latitude')).toBe('53.9');
    expect(url.searchParams.get('longitude')).toBe('27.5');

    expect(url.searchParams.get('current')).toBe(
      'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
    );

    expect(url.searchParams.get('timezone')).toBe('auto');
  });

  it('использует метрические единицы для metric', () => {
    const url = new URL(getWeatherUrl(53.9, 27.5, 'metric'));

    expect(url.searchParams.get('temperature_unit')).toBe('celsius');
    expect(url.searchParams.get('wind_speed_unit')).toBe('kmh');
    expect(url.searchParams.get('precipitation_unit')).toBe('mm');
  });

  it('использует имперские единицы для imperial', () => {
    const url = new URL(getWeatherUrl(40.7, -74, 'imperial'));

    expect(url.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(url.searchParams.get('wind_speed_unit')).toBe('mph');
    expect(url.searchParams.get('precipitation_unit')).toBe('inch');
  });
});

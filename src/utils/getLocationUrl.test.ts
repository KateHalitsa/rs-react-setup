import { describe, expect, it } from 'vitest';
import { getLocationUrl } from './getLocationUrl';

describe('getLocationUrl', () => {
  it('добавляет название города в параметр name', () => {
    const url = getLocationUrl('Minsk');

    expect(new URL(url).searchParams.get('name')).toBe('Minsk');
  });

  it('корректно обрабатывает пробелы и специальные символы', () => {
    const city = 'New York & London';
    const url = getLocationUrl(city);

    expect(new URL(url).searchParams.get('name')).toBe(city);
  });
});

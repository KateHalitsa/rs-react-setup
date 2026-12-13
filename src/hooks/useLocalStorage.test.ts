import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('возвращает initialValue, если ключ отсутствует', () => {
    const initialValue = ['Minsk'];

    const { result } = renderHook(() => useLocalStorage('locations', initialValue));

    expect(result.current[0]).toEqual(initialValue);
  });

  it('возвращает значение из валидного JSON', () => {
    localStorage.setItem('locations', JSON.stringify(['Minsk', 'Grodno']));

    const { result } = renderHook(() => useLocalStorage('locations', ['Brest']));

    expect(result.current[0]).toEqual(['Minsk', 'Grodno']);
  });

  it('возвращает initialValue при битом JSON', () => {
    localStorage.setItem('locations', '{invalid json');

    const initialValue = ['Minsk'];

    const { result } = renderHook(() => useLocalStorage('locations', initialValue));

    expect(result.current[0]).toEqual(initialValue);
  });

  it('обновляет значение и записывает его в localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('locations', ['Minsk']));

    act(() => {
      result.current[1](['Minsk', 'Grodno']);
    });

    expect(result.current[0]).toEqual(['Minsk', 'Grodno']);
    expect(localStorage.getItem('locations')).toBe(JSON.stringify(['Minsk', 'Grodno']));
  });

  it('не падает, если запись в localStorage завершается ошибкой', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });

    const { result } = renderHook(() => useLocalStorage('locations', ['Minsk']));

    expect(() => {
      act(() => {
        result.current[1](['Minsk', 'Grodno']);
      });
    }).not.toThrow();

    expect(result.current[0]).toEqual(['Minsk', 'Grodno']);
  });
});

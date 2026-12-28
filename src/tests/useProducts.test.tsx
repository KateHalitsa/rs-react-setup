import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProducts } from '../hooks/useProducts';
import type { Product } from '../types/types';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Product 1',
    price: 10,
    description: 'Description 1',
    category: 'electronics',
    image: 'image-1.jpg',
  },
  {
    id: 2,
    title: 'Product 2',
    price: 20,
    description: 'Description 2',
    category: 'electronics',
    image: 'image-2.jpg',
  },
];

describe('useProducts', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('успешно загружает продукты', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    });

    const { result } = renderHook(() => useProducts());

    expect(result.current.products).toEqual([]);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.products).toEqual(mockProducts);
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeNull();
  });

  it('обрабатывает HTTP-ошибки', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    });

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe('Failed to fetch products: 500 Internal Server Error');
    expect(result.current.products).toEqual([]);
  });

  it('обрабатывает сетевые ошибки', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
  });

  it('повторно получать товары при вызове refetch', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockProducts),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([mockProducts[0]]),
      });

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.products).toEqual(mockProducts);
    });

    act(() => {
      result.current.refetch();
    });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.products).toEqual([mockProducts[0]]);
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../store/cartStore';
import { useCartSummary } from '../store/useCartSummary';
import type { Product } from '../types/types';

const products: Product[] = [
  {
    id: 1,
    title: 'Product 1',
    price: 10,
    description: '',
    category: '',
    image: '',
  },
  {
    id: 2,
    title: 'Product 2',
    price: 20,
    description: '',
    category: '',
    image: '',
  },
];

describe('useCartSummary', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
  });

  it('returns zero totals for an empty cart', () => {
    const { result } = renderHook(() => useCartSummary(products));

    expect(result.current).toEqual({
      itemCount: 0,
      totalQuantity: 0,
      totalPrice: 0,
    });
  });

  it('updates summary when the cart store changes', () => {
    const { result } = renderHook(() => useCartSummary(products));

    act(() => {
      useCartStore.getState().addItem(1);
      useCartStore.getState().addItem(1);
      useCartStore.getState().addItem(2);
    });

    expect(result.current).toEqual({
      itemCount: 2,
      totalQuantity: 3,
      totalPrice: 40,
    });

    act(() => {
      useCartStore.getState().removeItem(1);
    });

    expect(result.current).toEqual({
      itemCount: 1,
      totalQuantity: 1,
      totalPrice: 20,
    });
  });
});

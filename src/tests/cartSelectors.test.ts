import { describe, expect, it } from 'vitest';
import { selectPositionCount, selectTotalPrice, selectTotalQuantity } from '../store/cartSelectors';
import type { CartItem, Product } from '../types/types';

const items: CartItem[] = [
  { productId: 1, quantity: 2 },
  { productId: 2, quantity: 3 },
];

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

describe('cart selectors', () => {
  it('counts unique cart positions', () => {
    expect(selectPositionCount(items)).toBe(2);
  });

  it('calculates total quantity', () => {
    expect(selectTotalQuantity(items)).toBe(5);
  });

  it('calculates total price', () => {
    expect(selectTotalPrice(items, products)).toBe(80);
  });

  it('returns zero for an empty cart', () => {
    expect(selectPositionCount([])).toBe(0);
    expect(selectTotalQuantity([])).toBe(0);
    expect(selectTotalPrice([], products)).toBe(0);
  });

  it('ignores cart items whose products are missing', () => {
    const cartWithMissingProduct: CartItem[] = [
      { productId: 1, quantity: 2 },
      { productId: 999, quantity: 5 },
    ];

    expect(selectTotalPrice(cartWithMissingProduct, products)).toBe(20);
  });

  it('returns zero when no products are available', () => {
    expect(selectTotalPrice(items, [])).toBe(0);
  });
});

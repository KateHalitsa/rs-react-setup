import type { CartItem, Product } from '../types/types';

export const selectPositionCount = (items: CartItem[]) => items.length;

export const selectTotalQuantity = (items: CartItem[]) =>
  items.reduce((total, item) => total + item.quantity, 0);

export const selectTotalPrice = (items: CartItem[], products: Product[]) => {
  const productsById = new Map(products.map((product) => [product.id, product]));

  return items.reduce((total, item) => {
    const product = productsById.get(item.productId);

    return total + (product ? product.price * item.quantity : 0);
  }, 0);
};

import type { Product } from '../types/types';
import { useCartStore } from './cartStore';
import { selectPositionCount, selectTotalPrice, selectTotalQuantity } from './cartSelectors';

export function useCartSummary(products: Product[]) {
  const items = useCartStore((state) => state.items);

  return {
    positionCount: selectPositionCount(items),
    totalQuantity: selectTotalQuantity(items),
    totalPrice: selectTotalPrice(items, products),
  };
}

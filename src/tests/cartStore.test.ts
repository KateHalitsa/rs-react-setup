import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../store/cartStore';

describe('cartStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
  });

  describe('addItem', () => {
    it('создает новую позицию в корзине с количеством 1.', () => {
      useCartStore.getState().addItem(1);
      expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
    });

    it('увеличивает количество вместо создания дублирующей позиции', () => {
      useCartStore.getState().addItem(1);

      useCartStore.getState().addItem(1);
      useCartStore.getState().addItem(1);

      expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 3 }]);
    });

    it('создает отдельные позиции для разных продуктов', () => {
      useCartStore.getState().addItem(1);
      useCartStore.getState().addItem(2);

      expect(useCartStore.getState().items).toEqual([
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 1 },
      ]);
    });
  });

  describe('изменения количества', () => {
    it('увеличивает количество продукции', () => {
      useCartStore.getState().addItem(1);

      useCartStore.getState().increaseQuantity(1);

      expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 2 }]);
    });

    it('уменьшает количество товара', () => {
      useCartStore.getState().addItem(1);
      useCartStore.getState().increaseQuantity(1);

      useCartStore.getState().decreaseQuantity(1);

      expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
    });

    it('удаляет позицию, когда количество уменьшается с 1 до 0', () => {
      useCartStore.getState().addItem(1);

      useCartStore.getState().decreaseQuantity(1);

      expect(useCartStore.getState().items).toEqual([]);
    });
  });

  describe('removeItem', () => {
    it('удаляет выбранный товар', () => {
      useCartStore.getState().addItem(1);
      useCartStore.getState().addItem(2);

      useCartStore.getState().removeItem(1);

      expect(useCartStore.getState().items).toEqual([{ productId: 2, quantity: 1 }]);
    });
  });

  describe('отсутствующие идентификаторы товаров', () => {
    it('ничего не происходит при увеличении количества отсутствующего товара', () => {
      useCartStore.getState().increaseQuantity(999);

      expect(useCartStore.getState().items).toEqual([]);
    });

    it('ничего не делает при уменьшении количества отсутствующего товара', () => {
      useCartStore.getState().decreaseQuantity(999);

      expect(useCartStore.getState().items).toEqual([]);
    });

    it('ничего не происходит при удалении отсутствующего товара', () => {
      useCartStore.getState().addItem(1);

      useCartStore.getState().removeItem(999);

      expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
    });
  });

  describe('постоянство', () => {
    it('сохраняются только элементы, находящиеся в хранилище корзины', () => {
      useCartStore.getState().addItem(1);
      useCartStore.getState().addItem(2);
      useCartStore.getState().increaseQuantity(2);

      const storedValue = localStorage.getItem('cart-storage');

      expect(storedValue).not.toBeNull();

      const parsedValue = JSON.parse(storedValue!);

      expect(parsedValue).toEqual({
        state: {
          items: [
            { productId: 1, quantity: 1 },
            { productId: 2, quantity: 2 },
          ],
        },
        version: 0,
      });

      expect(parsedValue.state).not.toHaveProperty('addItem');
      expect(parsedValue.state).not.toHaveProperty('removeItem');
      expect(parsedValue.state).not.toHaveProperty('increaseQuantity');
      expect(parsedValue.state).not.toHaveProperty('decreaseQuantity');
    });

    it('восстанавливает товары в корзине из localStorage', async () => {
      localStorage.setItem(
        'cart-storage',
        JSON.stringify({
          state: {
            items: [
              { productId: 1, quantity: 3 },
              { productId: 2, quantity: 1 },
            ],
          },
          version: 0,
        }),
      );

      await useCartStore.persist.rehydrate();

      expect(useCartStore.getState().items).toEqual([
        { productId: 1, quantity: 3 },
        { productId: 2, quantity: 1 },
      ]);

      expect(typeof useCartStore.getState().addItem).toBe('function');
      expect(typeof useCartStore.getState().removeItem).toBe('function');
    });
  });
});

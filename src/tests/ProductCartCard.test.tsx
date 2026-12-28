import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ProductCartCard } from '../components/ProductCartCard';
import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/types';

const product: Product = {
  id: 1,
  title: 'Fjallraven Backpack',
  price: 109.95,
  description: 'A practical backpack',
  category: 'bags',
  image: 'https://example.com/backpack.jpg',
};

function ProductCartCardHarness() {
  const item = useCartStore((state) =>
    state.items.find((cartItem) => cartItem.productId === product.id),
  );

  if (!item) {
    return null;
  }

  return <ProductCartCard product={product} quantity={item.quantity} />;
}

describe('ProductCartCard', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
    useCartStore.getState().addItem(product.id);
  });

  afterEach(() => {
    cleanup();
  });

  it('выводит информацию о товаре и его количество', () => {
    render(<ProductCartCardHarness />);

    expect(screen.getByRole('img', { name: product.title })).toHaveAttribute('src', product.image);

    expect(screen.getByRole('heading', { name: product.title, level: 2 })).toBeInTheDocument();

    expect(screen.getByText('Price: $109.95')).toBeInTheDocument();
    expect(screen.getByText('Quantity: 1')).toBeInTheDocument();
    expect(screen.getByText('Subtotal: $109.95')).toBeInTheDocument();
  });

  it('увеличивает количество', async () => {
    const user = userEvent.setup();

    render(<ProductCartCardHarness />);

    await user.click(
      screen.getByRole('button', {
        name: `Increase quantity of ${product.title}`,
      }),
    );

    expect(useCartStore.getState().items).toEqual([{ productId: product.id, quantity: 2 }]);

    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('Subtotal: $219.90')).toBeInTheDocument();
  });

  it('уменьшает количество', async () => {
    const user = userEvent.setup();

    useCartStore.getState().increaseQuantity(product.id);

    render(<ProductCartCardHarness />);

    await user.click(
      screen.getByRole('button', {
        name: `Decrease quantity of ${product.title}`,
      }),
    );

    expect(useCartStore.getState().items).toEqual([{ productId: product.id, quantity: 1 }]);

    expect(screen.getByText('Quantity: 1')).toBeInTheDocument();
  });

  it('удаляет позицию, когда количество уменьшается с 1 до 0', async () => {
    const user = userEvent.setup();

    render(<ProductCartCardHarness />);

    await user.click(
      screen.getByRole('button', {
        name: `Decrease quantity of ${product.title}`,
      }),
    );

    expect(useCartStore.getState().items).toEqual([]);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('удаляет товар при нажатии кнопки удаления', async () => {
    const user = userEvent.setup();

    render(<ProductCartCardHarness />);

    await user.click(
      screen.getByRole('button', {
        name: `Remove ${product.title} from cart`,
      }),
    );

    expect(useCartStore.getState().items).toEqual([]);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});

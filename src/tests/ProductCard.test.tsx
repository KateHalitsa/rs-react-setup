import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ProductCard } from '../components/ProductCard';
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

describe('ProductCard', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
  });

  afterEach(() => {
    cleanup();
  });

  it('отображает изображение, название и цену товара', () => {
    render(<ProductCard product={product} />);

    expect(screen.getByRole('img', { name: product.title })).toHaveAttribute('src', product.image);

    expect(screen.getByRole('heading', { name: product.title, level: 2 })).toBeInTheDocument();

    expect(screen.getByText('$109.95')).toBeInTheDocument();
    expect(screen.getByText('In cart: 0')).toBeInTheDocument();
  });

  it('добавляет товар в корзину при нажатии на кнопку', async () => {
    const user = userEvent.setup();

    render(<ProductCard product={product} />);

    await user.click(
      screen.getByRole('button', {
        name: `Add ${product.title} to cart`,
      }),
    );

    expect(useCartStore.getState().items).toEqual([{ productId: product.id, quantity: 1 }]);

    expect(screen.getByText('In cart: 1')).toBeInTheDocument();
  });

  it('увеличивает отображаемое количество при повторном добавлении товара', async () => {
    const user = userEvent.setup();

    render(<ProductCard product={product} />);

    const addButton = screen.getByRole('button', {
      name: `Add ${product.title} to cart`,
    });

    await user.click(addButton);
    await user.click(addButton);

    expect(useCartStore.getState().items).toEqual([{ productId: product.id, quantity: 2 }]);

    expect(screen.getByText('In cart: 2')).toBeInTheDocument();
  });
});

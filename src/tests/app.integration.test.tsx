import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from './setupTests';
import { useCartStore } from '../store/cartStore';

describe('Shop application integration', () => {
  it('поддерживает взаимодействие с каталогом, корзиной и темой оформления', async () => {
    const user = userEvent.setup();

    renderApp();

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();

    expect(await screen.findByText('In cart: 0')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Test Product to cart' }));

    expect(await screen.findByText('In cart: 1')).toBeInTheDocument();

    expect(screen.getByText('Items: 1')).toBeInTheDocument();
    expect(screen.getByText('Total quantity: 1')).toBeInTheDocument();
    expect(screen.getByText('Total: $10.00')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Cart' }));

    expect(await screen.findByRole('heading', { name: 'Your cart' })).toBeInTheDocument();

    expect(screen.getByText('Quantity: 1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Test Product' }));

    expect(await screen.findByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('Total price: $20.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Test Product from cart' }));

    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    });
  });
  it('восстанавливает корзину из localStorage после повторного монтирования', async () => {
    localStorage.setItem(
      'cart-storage',
      JSON.stringify({
        state: {
          items: [{ productId: 1, quantity: 2 }],
        },
        version: 0,
      }),
    );

    await useCartStore.persist.rehydrate();

    renderApp();

    expect(await screen.findByText('Items: 1')).toBeInTheDocument();
    expect(await screen.findByText('Total quantity: 2')).toBeInTheDocument();
    expect(await screen.findByText('Total: $20.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Cart' }));

    expect(await screen.findByText('Quantity: 2')).toBeInTheDocument();
  });
});

import type { Page } from '@playwright/test';

export function getCartPage(page: Page) {
  return {
    heading: page.getByRole('heading', { name: 'Your cart' }),

    emptyMessage: page.getByText('Your cart is empty.'),

    cartItems: page.getByRole('article'),

    product: (title: string) =>
      page.getByRole('article').filter({
        has: page.getByRole('heading', { name: title }),
      }),

    increaseButton: (title: string) =>
      page.getByRole('button', {
        name: `Increase quantity of ${title}`,
      }),

    decreaseButton: (title: string) =>
      page.getByRole('button', {
        name: `Decrease quantity of ${title}`,
      }),

    removeButton: (title: string) =>
      page.getByRole('button', {
        name: `Remove ${title} from cart`,
      }),

    totals: page.getByRole('region', { name: 'Cart totals' }),
  };
}

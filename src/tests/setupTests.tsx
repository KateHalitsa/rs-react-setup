import { cleanup, render } from '@testing-library/react';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { afterEach, beforeEach, vi } from 'vitest';

import { ThemeProvider } from '../context/ThemeContext';
import { routeTree } from '../routeTree.gen';
import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/types';

window.scrollTo = vi.fn();

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Test Product',
    price: 10,
    description: 'Test description',
    category: 'electronics',
    image: 'test.jpg',
  },
];

const mockFetch = vi.fn();

export function renderApp(initialEntry = '/') {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: [initialEntry],
    }),
  });

  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );

  return { router };
}

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });

  mockFetch.mockReset();
  mockFetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(mockProducts),
  });

  vi.stubGlobal('fetch', mockFetch);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

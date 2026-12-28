import { cleanup, render, screen } from '@testing-library/react';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CartSummary } from '../components/CartSummary';
import { useProducts } from '../hooks/useProducts';
import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/types';

vi.mock('../hooks/useProducts', () => ({
  useProducts: vi.fn(),
}));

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

const mockUseProducts = vi.mocked(useProducts);
async function renderCartSummary() {
  const rootRoute = createRootRoute({
    component: CartSummary,
  });

  const cartRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/cart',
    component: () => null,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([cartRoute]),
    history: createMemoryHistory({
      initialEntries: ['/'],
    }),
  });

  await router.load();

  return render(<RouterProvider router={router} />);
}

describe('CartSummary', () => {
  beforeEach(() => {
    localStorage.clear();

    useCartStore.setState({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ],
    });

    mockUseProducts.mockReturnValue({
      products,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('displays item count, total quantity and total price', async () => {
    await renderCartSummary();

    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total quantity: 5')).toBeInTheDocument();
    expect(screen.getByText('Total: $80.00')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'View cart' })).toBeInTheDocument();
  });

  it('displays loading state while products are loading', async () => {
    mockUseProducts.mockReturnValue({
      products: [],
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    });

    await renderCartSummary();

    expect(screen.getByText('Calculating total...')).toBeInTheDocument();
    expect(screen.queryByText(/^Total:/)).not.toBeInTheDocument();
  });

  it('displays error state when product prices are unavailable', async () => {
    mockUseProducts.mockReturnValue({
      products: [],
      isLoading: false,
      error: 'Failed to fetch products',
      refetch: vi.fn(),
    });

    await renderCartSummary();

    expect(screen.getByText('Prices unavailable')).toBeInTheDocument();
    expect(screen.queryByText(/^Total:/)).not.toBeInTheDocument();
  });
});

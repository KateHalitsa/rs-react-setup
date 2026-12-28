import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../types/types';

const PRODUCTS_URL = 'https://fakestoreapi.com/products';

type UseProductsResult = {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
};

async function fetchProducts(signal: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as Product[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred';
}

async function runProductsRequest(
  signal: AbortSignal,
  setProducts: (products: Product[]) => void,
  setIsLoading: (loading: boolean) => void,
  setError: (error: string | null) => void,
): Promise<void> {
  if (signal.aborted) {
    return;
  }

  setIsLoading(true);
  setError(null);

  try {
    const data = await fetchProducts(signal);

    if (!signal.aborted) {
      setProducts(data);
    }
  } catch (err) {
    if (!signal.aborted) {
      setError(getErrorMessage(err));
    }
  } finally {
    if (!signal.aborted) {
      setIsLoading(false);
    }
  }
}

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const loadProducts = useCallback(() => {
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    void runProductsRequest(controller.signal, setProducts, setIsLoading, setError);
  }, []);

  useEffect(() => {
    loadProducts();

    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [loadProducts]);

  return {
    products,
    isLoading,
    error,
    refetch: loadProducts,
  };
}

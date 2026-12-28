import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../store/cartStore';

const renderCounts = new Map<number, number>();

function ProductProbe({ productId }: { productId: number }) {
  const quantity = useCartStore(
    (state) => state.items.find((item) => item.productId === productId)?.quantity ?? 0,
  );

  renderCounts.set(productId, (renderCounts.get(productId) ?? 0) + 1);

  return (
    <output data-testid={`product-${productId}`}>
      {quantity}:{renderCounts.get(productId)}
    </output>
  );
}

function CartProbes() {
  return (
    <>
      <ProductProbe productId={1} />
      <ProductProbe productId={2} />
    </>
  );
}

describe('Zustand partial updates', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
  });

  afterEach(() => {
    cleanup();
  });

  it('rerenders only the component subscribed to the changed product', () => {
    render(<CartProbes />);

    const productA = screen.getByTestId('product-1');
    const productB = screen.getByTestId('product-2');

    const initialA = productA.textContent;
    const initialB = productB.textContent;

    act(() => {
      useCartStore.getState().addItem(2);
    });

    expect(productA.textContent).toBe(initialA);
    expect(productB.textContent).not.toBe(initialB);

    const afterAddingB = productA.textContent;
    const afterAddingBForB = productB.textContent;

    act(() => {
      useCartStore.getState().addItem(1);
    });

    expect(productA.textContent).not.toBe(afterAddingB);
    expect(productB.textContent).toBe(afterAddingBForB);
  });
});

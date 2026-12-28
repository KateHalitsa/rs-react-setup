import { createFileRoute } from '@tanstack/react-router';
import { useProducts } from '../hooks/useProducts';
import { useCartStore } from '../store/cartStore';
import { useCartSummary } from '../store/useCartSummary';
import { CartContent } from '../components/CartContent';

export const Route = createFileRoute('/cart')({
  component: CartPage,
});

function CartPage() {
  const { products, isLoading, error, refetch } = useProducts();
  const items = useCartStore((state) => state.items);
  const { itemCount, totalQuantity, totalPrice } = useCartSummary(products);

  return (
    <section>
      <h1>Your cart</h1>

      {items.length === 0 ? (
        <output>Your cart is empty.</output>
      ) : isLoading ? (
        <output>Loading cart...</output>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <button onClick={refetch}>Try again</button>
        </div>
      ) : (
        <CartContent
          products={products}
          items={items}
          itemCount={itemCount}
          totalQuantity={totalQuantity}
          totalPrice={totalPrice}
        />
      )}
    </section>
  );
}

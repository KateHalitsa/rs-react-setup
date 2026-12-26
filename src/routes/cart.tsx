import { createFileRoute } from '@tanstack/react-router';
import { useProducts } from '../hooks/useProducts';
import { useCartStore } from '../store/cartStore';
import { ProductCartCard } from '../components/ProductCartCard';
import { selectTotalPrice, selectTotalQuantity } from '../store/cartSelectors';

export const Route = createFileRoute('/cart')({
  component: CartPage,
});

function CartPage() {
  const { products, isLoading, error, refetch } = useProducts();
  const items = useCartStore((state) => state.items);

  const cartProducts = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);

    return product ? [{ ...item, product }] : [];
  });
  if (isLoading) {
    return <output>Loading products...</output>;
  }

  if (cartProducts.length === 0) {
    return <output>No products found in a cart.</output>;
  }

  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button onClick={refetch}>Try again</button>
      </div>
    );
  }

  return (
    <div>
      {cartProducts.map((product) => (
        <ProductCartCard key={product.productId} product={product.product} />
      ))}
      <div className="results">
        <p>Total quantity: {selectTotalQuantity(cartProducts)}</p>
        <p>Total Price: {selectTotalPrice(cartProducts, products).toFixed(2)}$</p>
      </div>
    </div>
  );
}

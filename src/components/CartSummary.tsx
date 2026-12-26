import { Link } from '@tanstack/react-router';
import { useProducts } from '../hooks/useProducts';
import { useCartSummary } from '../store/useCartSummary';

export function CartSummary() {
  const { products, isLoading, error } = useProducts();

  const { itemCount, totalQuantity, totalPrice } = useCartSummary(products);

  return (
    <aside className="cart-summary" aria-label="Cart summary">
      <h2>Cart summary</h2>

      <p>Items: {itemCount}</p>
      <p>Total quantity: {totalQuantity}</p>

      {isLoading ? (
        <p>Calculating total...</p>
      ) : error ? (
        <p>Prices unavailable</p>
      ) : (
        <p>Total: ${totalPrice.toFixed(2)}</p>
      )}

      <Link to="/cart">View cart</Link>
    </aside>
  );
}

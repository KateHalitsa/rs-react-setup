import type { CartItem, Product } from '../types/types';
import { ProductCartCard } from './ProductCartCard';

type CartContentProps = {
  products: Product[];
  items: CartItem[];
  itemCount: number;
  totalQuantity: number;
  totalPrice: number;
};

export function CartContent({
  products,
  items,
  itemCount,
  totalQuantity,
  totalPrice,
}: CartContentProps) {
  const cartProducts = items.flatMap((item) => {
    const cartProduct = products.find((product) => product.id === item.productId);

    return cartProduct ? [{ cartProduct, quantity: item.quantity }] : [];
  });

  return (
    <div className="cart">
      {cartProducts.map(({ cartProduct, quantity }) => (
        <ProductCartCard key={cartProduct.id} product={cartProduct} quantity={quantity} />
      ))}

      {cartProducts.length === 0 && <output>Some products are currently unavailable.</output>}

      <section aria-label="Cart totals">
        <p>Item count: {itemCount}</p>
        <p>Total quantity: {totalQuantity}</p>
        <p>Total price: ${totalPrice.toFixed(2)}</p>
      </section>
    </div>
  );
}

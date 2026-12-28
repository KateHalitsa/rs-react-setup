import type { Product } from '../types/types';
import { useCartStore } from '../store/cartStore';

type ProductCartCardProps = {
  product: Product;
  quantity: number;
};

export function ProductCartCard({ product, quantity }: ProductCartCardProps) {
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <article aria-labelledby={`cart-product-${product.id}`}>
      <img src={product.image} alt={product.title} />

      <h2 id={`cart-product-${product.id}`}>{product.title}</h2>

      <p>Price: ${product.price.toFixed(2)}</p>

      <div className="quantity">
        <button
          aria-label={`Decrease quantity of ${product.title}`}
          onClick={() => decreaseQuantity(product.id)}
        >
          -
        </button>
        <p>Quantity: {quantity}</p>
        <button
          aria-label={`Increase quantity of ${product.title}`}
          onClick={() => increaseQuantity(product.id)}
        >
          +
        </button>
      </div>
      <button
        aria-label={`Remove ${product.title} from cart`}
        onClick={() => removeItem(product.id)}
      >
        Remove
      </button>

      <p>Subtotal: ${(product.price * quantity).toFixed(2)}</p>
    </article>
  );
}

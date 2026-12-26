import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/types';
type Props = { product: Product };
export function ProductCartCard({ product }: Props) {
  const increaseItem = useCartStore((state) => state.increaseQuantity);
  const decreaseItem = useCartStore((state) => state.decreaseQuantity);

  const quantity = useCartStore(
    (state) => state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );
  return (
    <>
      <div>
        <img src={product.image} alt={product.title}></img>
        <p>{product.title}</p>
        <p>{product.price}</p>
        <div className="cart-controls">
          <button onClick={() => decreaseItem(product.id)}>-</button>
          <p> {quantity}</p>

          <button onClick={() => increaseItem(product.id)}>+</button>
        </div>
      </div>
    </>
  );
}

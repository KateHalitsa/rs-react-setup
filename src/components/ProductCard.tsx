import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/types';
type Props = { product: Product };
export function ProductCard({ product }: Props) {
  const addItem = useCartStore((state) => state.addItem);

  const quantity = useCartStore(
    (state) => state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );
  return (
    <>
      <div>
        <img src={product.image} alt={product.title}></img>
        <p>
          {product.title}
          <span>{product.rating?.rate}</span>
        </p>
        <p>{product.price}</p>
        <p>{product.description}</p>
        <div className="cart-add">
          <p>In cart: {quantity}</p>

          <button onClick={() => addItem(product.id)}>Add to cart</button>
        </div>
      </div>
    </>
  );
}

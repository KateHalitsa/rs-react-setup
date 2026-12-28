import type { Product } from '../types/types';
import { useCartStore } from '../store/cartStore';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const quantity = useCartStore(
    (state) => state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );

  return (
    <article aria-labelledby={`product-${product.id}`}>
      <img src={product.image} alt={product.title} />

      <h2 id={`product-${product.id}`}>{product.title}</h2>

      <p>${product.price.toFixed(2)}</p>

      <p>In cart: {quantity}</p>

      <button aria-label={`Add ${product.title} to cart`} onClick={() => addItem(product.id)}>
        Add to cart
      </button>
    </article>
  );
}

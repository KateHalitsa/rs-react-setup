import { createFileRoute } from '@tanstack/react-router';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';

export const Route = createFileRoute('/')({
  component: CatalogPage,
});

function CatalogPage() {
  const { products, isLoading, error, refetch } = useProducts();

  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button onClick={refetch}>Try again</button>
      </div>
    );
  }

  if (isLoading) {
    return <output>Loading products...</output>;
  }

  if (products.length === 0) {
    return <output>No products found.</output>;
  }

  return (
    <div>
      <h1>Products</h1>
      <div className="products-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

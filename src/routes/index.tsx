import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: CatalogPage,
});

function CatalogPage() {
  return <div>Hello "/"!</div>;
}

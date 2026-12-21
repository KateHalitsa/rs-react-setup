import { render } from '@testing-library/react';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { routeTree } from '../routeTree.gen';

export function renderApp(path = '/characters?page=1') {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: [path],
    }),
  });

  const result = render(<RouterProvider router={router} />);

  return { ...result, router };
}

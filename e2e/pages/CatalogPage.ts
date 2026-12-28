import type { Page } from '@playwright/test';

export function getCatalogPage(page: Page) {
  const product = (title: string) =>
    page.getByRole('article').filter({
      has: page.getByRole('heading', { name: title }),
    });

  const addButton = (title: string) =>
    page.getByRole('button', {
      name: `Add ${title} to cart`,
    });

  return {
    heading: page.getByRole('heading', { name: 'Products' }),

    product,

    addButton,

    inCartText: (title: string) =>
      product(title).getByText(/In cart:/u),

    addProduct: async (title: string) => {
      await addButton(title).click();
    },
  };
}
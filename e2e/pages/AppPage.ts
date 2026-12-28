import type { Page } from '@playwright/test';

export function getAppPage(page: Page) {
  const catalogLink = page.getByRole('link', {
    name: 'Catalog',
    exact: true,
  });

  const cartLink = page.getByRole('link', {
    name: 'Cart',
    exact: true,
  });

  const themeButton = page.getByRole('button', {
    name: /Switch to (dark|light) theme/u,
  });

  return {
    cartSummary: page.getByRole('complementary', {
      name: 'Cart summary',
    }),

    catalogLink,
    cartLink,
    themeButton,

    openCatalog: async () => {
      await catalogLink.click();
    },

    openCart: async () => {
      await cartLink.click();
    },

    toggleTheme: async () => {
      await themeButton.click();
    },
  };
}

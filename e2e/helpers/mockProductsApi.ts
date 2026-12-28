import type { Page } from '@playwright/test';
import { products } from '../fixtures/products';

export async function mockProductsApi(page: Page) {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(products),
    });
  });
}

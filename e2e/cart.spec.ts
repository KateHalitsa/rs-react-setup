import { expect, test } from '@playwright/test';
import { mockProductsApi } from './helpers/mockProductsApi';
import { getAppPage } from './pages/AppPage';
import { getCatalogPage } from './pages/CatalogPage';
import { getCartPage } from './pages/CartPage';

test.beforeEach(async ({ page }) => {
  await mockProductsApi(page);
});

test('в каталоге отображаются товары, а добавление товара обновляет корзину', async ({ page }) => {
  const app = getAppPage(page);
  const catalog = getCatalogPage(page);

  await page.goto('/');

  await expect(catalog.heading).toBeVisible();

  await expect(catalog.product('Fjallraven Backpack')).toBeVisible();

  await catalog.addProduct('Fjallraven Backpack');

  await expect(catalog.inCartText('Fjallraven Backpack')).toHaveText('In cart: 1');

  await expect(app.cartSummary).toContainText('Items: 1');
  await expect(app.cartSummary).toContainText('Total quantity: 1');
  await expect(app.cartSummary).toContainText('Total: $109.95');
});

test('корректно рассчитывает итоги для нескольких товаров', async ({ page }) => {
  const app = getAppPage(page);
  const catalog = getCatalogPage(page);
  const cart = getCartPage(page);

  await page.goto('/');

  await catalog.addProduct('Fjallraven Backpack');
  await catalog.addProduct('Mens Casual Premium Slim Fit T-Shirts');

  await app.openCart();

  await cart.increaseButton('Fjallraven Backpack').click();
  await cart.increaseButton('Fjallraven Backpack').click();

  await cart.increaseButton('Mens Casual Premium Slim Fit T-Shirts').click();

  await cart.increaseButton('Mens Casual Premium Slim Fit T-Shirts').click();

  await cart.increaseButton('Mens Casual Premium Slim Fit T-Shirts').click();

  await expect(cart.product('Fjallraven Backpack')).toContainText('Quantity: 3');

  await expect(cart.product('Mens Casual Premium Slim Fit T-Shirts')).toContainText('Quantity: 4');

  await expect(cart.totals).toContainText('Item count: 2');
  await expect(cart.totals).toContainText('Total quantity: 7');
  await expect(cart.totals).toContainText('Total price: $419.05');

  await expect(app.cartSummary).toContainText('Items: 2');
  await expect(app.cartSummary).toContainText('Total quantity: 7');
  await expect(app.cartSummary).toContainText('Total: $419.05');
});
test('изменение количества и удаление товара из корзины', async ({ page }) => {
  const catalog = getCatalogPage(page);
  const cart = getCartPage(page);

  await page.goto('/');

  await catalog.addProduct('Fjallraven Backpack');
  await page.getByRole('link', { name: 'Cart', exact: true }).click();

  await cart.increaseButton('Fjallraven Backpack').click();

  await expect(cart.product('Fjallraven Backpack')).toContainText('Quantity: 2');

  await cart.decreaseButton('Fjallraven Backpack').click();

  await expect(cart.product('Fjallraven Backpack')).toContainText('Quantity: 1');

  await cart.removeButton('Fjallraven Backpack').click();

  await expect(cart.emptyMessage).toBeVisible();
});
test('товар удаляется при уменьшении количества с 1 до 0', async ({ page }) => {
  const catalog = getCatalogPage(page);
  const cart = getCartPage(page);

  await page.goto('/');

  await catalog.addProduct('Fjallraven Backpack');

  await page.getByRole('link', { name: 'Cart', exact: true }).click();

  await cart.decreaseButton('Fjallraven Backpack').click();

  await expect(cart.product('Fjallraven Backpack')).toHaveCount(0);

  await expect(cart.emptyMessage).toBeVisible();
});
test('показывает пустую корзину при прямом переходе на /cart', async ({ page }) => {
  const cart = getCartPage(page);

  await page.goto('/cart');

  await expect(cart.heading).toBeVisible();
  await expect(cart.emptyMessage).toBeVisible();
});
test('корзина сохраняется при навигации между каталогом и корзиной', async ({ page }) => {
  const app = getAppPage(page);
  const catalog = getCatalogPage(page);
  const cart = getCartPage(page);

  await page.goto('/');

  await catalog.addProduct('Fjallraven Backpack');

  await expect(app.cartSummary).toContainText('Items: 1');
  await expect(app.cartSummary).toContainText('Total: $109.95');

  await app.openCart();

  await expect(cart.product('Fjallraven Backpack')).toBeVisible();
  await expect(cart.totals).toContainText('Item count: 1');
  await expect(cart.totals).toContainText('Total price: $109.95');

  await app.openCatalog();

  await expect(catalog.inCartText('Fjallraven Backpack')).toHaveText('In cart: 1');

  await expect(app.cartSummary).toContainText('Items: 1');
  await expect(app.cartSummary).toContainText('Total: $109.95');

  await app.openCart();

  await expect(cart.product('Fjallraven Backpack')).toBeVisible();
  await expect(cart.totals).toContainText('Total price: $109.95');
});
test('корзина сохраняется после перезагрузки страницы', async ({ page }) => {
  const app = getAppPage(page);
  const catalog = getCatalogPage(page);
  const cart = getCartPage(page);

  await page.goto('/');

  await catalog.addProduct('Fjallraven Backpack');
  await catalog.addProduct('Mens Casual Premium Slim Fit T-Shirts');

  await catalog.inCartText('Fjallraven Backpack').waitFor();

  await app.openCart();

  await cart.increaseButton('Fjallraven Backpack').click();

  await expect(cart.totals).toContainText('Total quantity: 3');
  await expect(cart.totals).toContainText('Total price: $242.20');

  await page.reload();

  await expect(cart.heading).toBeVisible();

  await expect(cart.product('Fjallraven Backpack')).toContainText('Quantity: 2');

  await expect(cart.product('Mens Casual Premium Slim Fit T-Shirts')).toContainText('Quantity: 1');

  await expect(cart.totals).toContainText('Item count: 2');
  await expect(cart.totals).toContainText('Total quantity: 3');
  await expect(cart.totals).toContainText('Total price: $242.20');

  await expect(app.cartSummary).toContainText('Items: 2');
  await expect(app.cartSummary).toContainText('Total quantity: 3');
  await expect(app.cartSummary).toContainText('Total: $242.20');
});
test('тема переключается, сохраняется при навигации и сбрасывается после reload', async ({
  page,
}) => {
  const app = getAppPage(page);

  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await app.toggleTheme();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await expect(app.themeButton).toHaveAccessibleName('Switch to light theme');

  await app.openCart();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.reload();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

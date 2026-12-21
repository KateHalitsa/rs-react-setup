import { test, expect } from '@playwright/test';
import { createCharactersPage } from './pages/CharactersPage';
import { mockApi } from './helpers/mockApi';
test.describe('Pagination', () => {
  test('Открывается каталог с первой страницей (?page=1)', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();

    await expect(page).toHaveURL(/page=1/u);
  });
  test('После нажатия кнопки Next URL содержит page=2', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();
    await characters.nextPage();

    await expect(page).toHaveURL(/page=2/u);
  });
  test('В каталоге отображаются персонажи второй страницы', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();
    await characters.nextPage();

    await expect(page.getByText('Rapunzel')).toBeVisible();
    await expect(page.getByText('Anna')).toBeVisible();
  });
});

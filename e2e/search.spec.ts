import { test, expect } from '@playwright/test';
import { createCharactersPage } from './pages/CharactersPage';
import { mockApi } from './helpers/mockApi';
test.describe('Search', () => {
  test('ввод имени персонажа', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();
    await characters.search('Mickey');
    await expect(page.getByText('Mickey')).toBeVisible();
  });
  test('Персонаж не найден', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();
    await characters.search('Anastasia');
    await expect(page.getByText('No characters found')).toBeVisible();
  });
  test('сброс номера страницы на page=1 при изменении поиска', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();
    await characters.nextPage();

    await characters.search('Mickey');
    await expect(page.getByText('Mickey')).toBeVisible();
    await expect(page).toHaveURL(/page=1/u);
  });
});

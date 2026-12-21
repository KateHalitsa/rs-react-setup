import { test, expect } from '@playwright/test';
import { createCharactersPage } from './pages/CharactersPage';
import { mockApi } from './helpers/mockApi';

test.describe('Character details', () => {
  test('Открывает детали персонажа по нажатию на карточку', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await characters.goto();
    await expect(
      page.getByRole('link').filter({
        has: page.getByRole('heading', {
          name: 'Mickey Mouse',
          level: 2,
        }),
      }),
    ).toBeVisible();
    await characters.openCharacter('Mickey Mouse');
    await expect(characters.characterDetails).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Mickey Mouse',
        level: 3,
      }),
    ).toBeVisible();

    await expect(page.getByText(/Fantasia/u)).toBeVisible();
    await expect(page).toHaveURL(/\/characters\/1/u);
  });
  test('Открывает детали персонажа при прямом переходе по URL', async ({ page }) => {
    await mockApi(page);
    const characters = createCharactersPage(page);

    await page.goto('/characters/1?page=1');

    await expect(characters.characterDetails).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Mickey Mouse',
        level: 3,
      }),
    ).toBeVisible();
  });
  test('Показывает 404 для несуществующего персонажа и возвращается к списку с сохранением параметров', async ({
    page,
  }) => {
    await mockApi(page);

    await page.goto('/characters/999?page=2&search=Anna');

    await expect(page.getByRole('heading', { name: /character not found/i })).toBeVisible();

    await page.getByRole('link', { name: 'Close' }).click();

    await expect(page).toHaveURL(/\/characters\?page=2&search=Anna/u);
  });
  test('Закрывает детали и сохраняет параметры страницы', async ({ page }) => {
    await mockApi(page);
    const characters = createCharactersPage(page);

    await page.goto('/characters?page=2&search=Mickey');

    await characters.openCharacter('Mickey Mouse');

    await expect(characters.characterDetails).toBeVisible();

    await characters.closeDetail();

    await expect(page).toHaveURL(/\/characters\?page=2&search=Mickey/u);
  });
  test('Показывает Loading character во время загрузки деталей', async ({ page }) => {
    await mockApi(page, { delay: 1500 });
    const characters = createCharactersPage(page);

    await page.goto('/characters/1?page=1');

    await expect(page.getByText('Loading character...')).toBeVisible();

    await expect(characters.characterDetails).toBeVisible();
  });
  test('Сохраняет детали персонажа после перезагрузки страницы', async ({ page }) => {
    await mockApi(page);

    const characters = createCharactersPage(page);

    await page.goto('/characters/1?page=1');
    await page.reload();

    await expect(characters.characterDetails).toBeVisible();

    await expect(
      page.getByRole('heading', {
        name: 'Mickey Mouse',
        level: 3,
      }),
    ).toBeVisible();

    await expect(page).toHaveURL(/\/characters\/1\?page=1/u);
  });
  test('Показывает 404 для неизвестного маршрута и возвращается к списку', async ({ page }) => {
    await mockApi(page);

    await page.goto('/unknown-page');

    await expect(page.getByRole('heading', { name: /404/i })).toBeVisible();

    await expect(page.getByText('Page not found')).toBeVisible();

    await page
      .getByRole('link', {
        name: 'Back to Home',
      })
      .click();

    await expect(page).toHaveURL('/characters?page=1');
  });
});

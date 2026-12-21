import type { Page } from '@playwright/test';
import {
  characterDetailFixture,
  characterNotFoundFixture,
  charactersPage1Fixture,
  charactersPage2Fixture,
} from '../../src/test/fixtures';

export async function mockApi(page: Page, options?: { delay?: number }) {
  await page.route('https://api.disneyapi.dev/**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;

    let response;

    if (pathname === '/character') {
      const name = url.searchParams.get('name');
      const pageNumber = url.searchParams.get('page');

      if (name) {
        if (name.toLowerCase() === 'mickey') {
          response = {
            info: {
              count: 1,
              totalPages: 1,
              previousPage: null,
              nextPage: null,
            },
            data: [charactersPage1Fixture.data[0]],
          };
        } else {
          response = characterNotFoundFixture;
        }
      } else {
        switch (pageNumber) {
          case '1':
            response = charactersPage1Fixture;
            break;
          case '2':
            response = charactersPage2Fixture;
            break;
          default:
            response = charactersPage1Fixture;
        }
      }
    } else {
      const match = pathname.match(/^\/character\/(\d+)$/u);

      if (!match) {
        await route.fallback();
        return;
      }

      const id = match[1];

      response = id === '1' ? characterDetailFixture : characterNotFoundFixture;

      if (options?.delay) {
        await new Promise((resolve) => setTimeout(resolve, options.delay));
      }
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });
}

import type { Page } from '@playwright/test';
export function createCharactersPage(page: Page) {
  const searchInput = page.getByRole('searchbox', {
    name: 'Search characters',
  });
  const nextButton = page.getByRole('button', {
    name: /next/iu,
  });
  const closeButton = page.getByRole('link', {
    name: 'Close',
  });
  const characterDetails = page.getByRole('heading', { name: /character details/i, level: 2 });
  const heading404 = page.getByRole('heading', { name: /not found/i });
  const backToHome = page.getByRole('link', { name: /back to home/i });
  return {
    searchInput,
    nextButton,
    closeButton,
    characterDetails,
    heading404,
    backToHome,
    goto: () => page.goto('/characters'),
    search: (value: string) => searchInput.fill(value),

    nextPage: () => nextButton.click(),

    openCharacter: (name: string) =>
      page
        .getByRole('link')
        .filter({
          has: page.getByRole('heading', {
            name,
            level: 2,
          }),
        })
        .click(),
    closeDetail: () => closeButton.click(),
  };
}

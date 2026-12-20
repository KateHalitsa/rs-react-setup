import { screen } from '@testing-library/react';
import { renderApp } from './renderApp';
import { mockFetch } from './setupTests';

describe('CharacterNotFound', () => {
  it('Отображает сообщение Character not found', async () => {
    const { router } = renderApp('/characters/123?page=2&search=Mickey');
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: () => ({
        info: {
          count: 0,
          totalPages: 0,
          previousPage: null,
          nextPage: null,
        },
        data: [],
      }),
    });
    await router.load();

    expect(await screen.findByRole('heading', { name: 'Character not found' })).toBeInTheDocument();
    const link = await screen.findByRole('link', {
      name: /Close/iu,
    });
    expect(link).toHaveAttribute('href', '/characters?page=2&search=Mickey');
  });
});

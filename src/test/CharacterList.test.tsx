import { screen } from '@testing-library/react';
import { charactersPage1Fixture } from './fixtures';
import { renderApp } from './renderApp';
import { mockFetch } from './setupTests';

describe('CharacterList', () => {
  it('Отображает персонажей', async () => {
    const { router } = renderApp('/characters?page=1');
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: () => charactersPage1Fixture,
    });
    await router.load();

    expect(await screen.findByRole('heading', { name: 'Mickey Mouse' })).toBeInTheDocument();

    expect(screen.getByRole('img', { name: 'Mickey Mouse' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Tinker Bell' })).toBeInTheDocument();

    expect(screen.queryByRole('img', { name: 'Tinker Bell' })).not.toBeInTheDocument();
  });
  it('Формирует ссылки с правильным ID и параметрами page и search', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: () => charactersPage1Fixture,
    });

    renderApp('/characters?page=2&search=Mickey');

    const link = await screen.findByRole('link', {
      name: /Mickey Mouse/iu,
    });

    expect(link).toHaveAttribute('href', '/characters/1?page=2&search=Mickey');
  });
});

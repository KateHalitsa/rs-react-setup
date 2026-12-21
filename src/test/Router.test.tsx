import { waitFor, screen } from '@testing-library/react';
import { charactersFixture, charactersPage1Fixture, charactersPage2Fixture } from './fixtures';
import { mockFetch } from './setupTests';
import { renderApp } from './renderApp';
import userEvent from '@testing-library/user-event';

function jsonResponse(data: unknown) {
  return {
    ok: true,
    status: 200,
    json: () => data,
  };
}

function mockCharactersPage(fixture = charactersPage1Fixture) {
  mockFetch.mockResolvedValue(jsonResponse(fixture));
}

function mockApi() {
  mockFetch.mockImplementation((url: string) => {
    if (/\/character\/\d+$/u.test(url)) {
      return jsonResponse({
        info: {
          count: 1,
          totalPages: 1,
          previousPage: null,
          nextPage: null,
        },
        data: charactersFixture,
      });
    }

    const parsedUrl = new URL(url);

    if (parsedUrl.searchParams.get('page') === '2') {
      return jsonResponse(charactersPage2Fixture);
    }

    return jsonResponse(charactersPage1Fixture);
  });
}

function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

describe('Router', () => {
  describe('Redirects', () => {
    it('Перенаправляет с главной страницы на список персонажей', async () => {
      mockCharactersPage();

      const { router } = renderApp('/');

      expect(await screen.findByRole('heading', { name: /Mickey Mouse/iu })).toBeInTheDocument();

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/characters');
        expect(router.state.location.search).toEqual({ page: 1 });
      });
    });
    it('Добавляет page=1, если параметр page отсутствует', async () => {
      mockCharactersPage();

      const { router } = renderApp('/characters');

      await waitFor(() => {
        expect(router.state.location.href).toBe('/characters?page=1');
      });
    });
    it('Обновляет URL при поиске и сбрасывает страницу на первую', async () => {
      const user = userEvent.setup();
      mockApi();

      const { router } = renderApp('/characters?page=2');

      const search = await screen.findByRole('searchbox', {
        name: /search characters/iu,
      });

      await user.type(search, 'Mickey');

      await waitFor(() => {
        expect(router.state.location.search).toEqual({
          page: 1,
          search: 'Mickey',
        });
      });
    });
  });
  describe('Pagination', () => {
    it('Переключает страницы и обновляет URL', async () => {
      const user = userEvent.setup();
      mockApi();

      const { router } = renderApp('/characters?page=1');

      expect(await screen.findByRole('heading', { name: 'Mickey Mouse' })).toBeInTheDocument();

      expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();

      await user.click(screen.getByRole('button', { name: /next/iu }));

      expect(await screen.findByRole('heading', { name: 'Rapunzel' })).toBeInTheDocument();

      await waitFor(() => {
        expect(router.state.location.search).toEqual({ page: 2 });
      });

      expect(screen.getByRole('button', { name: /next/iu })).toBeDisabled();

      await user.click(screen.getByRole('button', { name: /previous/iu }));

      expect(await screen.findByRole('heading', { name: 'Mickey Mouse' })).toBeInTheDocument();

      await waitFor(() => {
        expect(router.state.location.search).toEqual({ page: 1 });
      });
    });
  });
  describe('Search', () => {
    it('Показывает сообщение при отсутствии результатов поиска', async () => {
      const emptyFixture = {
        info: {
          count: 0,
          totalPages: 0,
          previousPage: null,
          nextPage: null,
        },
        data: [],
      };

      mockFetch.mockResolvedValue(jsonResponse(emptyFixture));

      renderApp('/characters?page=1&search=Unknown');

      expect(await screen.findByText(/no characters found/iu)).toBeInTheDocument();

      expect(screen.queryByRole('button', { name: /next/iu })).not.toBeInTheDocument();

      expect(screen.queryByRole('button', { name: /previous/iu })).not.toBeInTheDocument();
    });
  });
  describe('Character details', () => {
    it('Открывает детали персонажа, сохраняя список и параметры URL', async () => {
      const user = userEvent.setup();
      mockApi();

      const { router } = renderApp('/characters?page=1&search=Mickey');

      const characterLink = await screen.findByRole('link', {
        name: /Mickey Mouse/iu,
      });

      await user.click(characterLink);

      expect(
        await screen.findByRole('heading', { name: /character details/iu }),
      ).toBeInTheDocument();

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/characters/1');
        expect(router.state.location.search).toEqual({
          page: 1,
          search: 'Mickey',
        });
      });

      expect(characterLink).toHaveAttribute('href', '/characters/1?page=1&search=Mickey');
    });
    it('Открывает детали персонажа, сохраняя список и параметры URL', async () => {
      const user = userEvent.setup();
      mockApi();

      const { router } = renderApp('/characters?page=2&search=Anna');

      const characterLink = await screen.findByRole('link', {
        name: /Anna/iu,
      });

      await user.click(characterLink);

      expect(
        await screen.findByRole('heading', { name: /character details/iu }),
      ).toBeInTheDocument();

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/characters/4');
        expect(router.state.location.search).toEqual({
          page: 2,
          search: 'Anna',
        });
      });

      expect(screen.getByRole('heading', { name: /Mickey Mouse/iu })).toBeInTheDocument();
    });
    it('Показывает загрузку до получения данных персонажа', async () => {
      const user = userEvent.setup();

      const detailRequest = deferred<ReturnType<typeof jsonResponse>>();

      mockFetch.mockImplementation((url: string) => {
        if (/\/character\/\d+$/u.test(url)) {
          return detailRequest.promise;
        }

        return Promise.resolve(jsonResponse(charactersPage1Fixture));
      });

      renderApp('/characters?page=1');

      await user.click(await screen.findByRole('link', { name: /Mickey Mouse/iu }));

      expect(await screen.findByText(/loading character/iu)).toBeInTheDocument();

      detailRequest.resolve(
        jsonResponse({
          info: {
            count: 1,
            totalPages: 1,
            previousPage: null,
            nextPage: null,
          },
          data: charactersFixture,
        }),
      );

      expect(
        await screen.findByRole('heading', { name: /character details/iu }),
      ).toBeInTheDocument();
    });
    it('Закрывает детали и возвращается к списку с прежними параметрами', async () => {
      const user = userEvent.setup();
      mockApi();

      const { router } = renderApp('/characters/1?page=2&search=Mickey');

      await screen.findByRole('heading', { name: /character details/iu });

      await user.click(screen.getByRole('link', { name: /close/iu }));

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/characters');
        expect(router.state.location.search).toEqual({
          page: 2,
          search: 'Mickey',
        });
      });
    });
    it('Загружает детали персонажа при прямом открытии URL', async () => {
      mockApi();

      renderApp('/characters/1?page=2&search=Mickey');

      expect(
        await screen.findByRole('heading', { name: /character details/iu }),
      ).toBeInTheDocument();

      expect(await screen.findByText('Mickey Mouse')).toBeInTheDocument();
    });
    it('Показывает Character not found для несуществующего ID', async () => {
      mockFetch.mockResolvedValue(
        jsonResponse({
          info: {
            count: 0,
            totalPages: 0,
            previousPage: null,
            nextPage: null,
          },
          data: [],
        }),
      );

      renderApp('/characters/999999?page=1');

      expect(
        await screen.findByRole('heading', {
          name: /character not found/iu,
        }),
      ).toBeInTheDocument();
    });
  });
  it.each(['/about', '/unknown-page'])('Показывает 404 для маршрута %s', async (path) => {
    renderApp(path);

    expect(await screen.findByRole('heading', { name: /404|About/iu })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /RS School|back to home/iu })).toBeInTheDocument();
  });
});

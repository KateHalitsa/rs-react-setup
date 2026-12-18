import { fetchCharacter, fetchCharacters } from '../api/fetch';
import { charactersPage1Fixture } from './fixtures';
import { mockFetch } from './setupTests';

describe('fetchCharacters', () => {
  it('Правильно формирует URL с page', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => charactersPage1Fixture,
    });
    await fetchCharacters({ page: 1, search: 'Mickey' });

    const url = new URL(mockFetch.mock.calls[0][0]);

    expect(url.searchParams.get('page')).toBe('1');
    expect(url.searchParams.get('pageSize')).toBe('12');
    expect(url.searchParams.get('name')).toBe('Mickey');
  });
  it('Преобразует _id в id', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => charactersPage1Fixture,
    });
    const result = await fetchCharacters({ page: 1, search: 'Mickey' });
    expect(result.characters[0].id).toBe(charactersPage1Fixture.data[0]._id);
  });
  it('Правильно возвращает totalPages', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => charactersPage1Fixture,
    });
    const result = await fetchCharacters({ page: 1, search: 'Mickey' });
    expect(result.totalPages).toBe(charactersPage1Fixture.info.totalPages);
  });
  it('Выбрасывает ошибку при !response.ok', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });
    await expect(fetchCharacters({ page: 1, search: 'Mickey' })).rejects.toThrow(
      'Failed to fetch characters: 500',
    );
  });
});
describe('fetchCharacter', () => {
  it('Преобразует _id в id', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        info: {
          count: 1,
          totalPages: 1,
          previousPage: null,
          nextPage: null,
        },
        data: charactersPage1Fixture.data[1],
      }),
    });
    const result = await fetchCharacter(1);
    expect(result?.id).toBe(charactersPage1Fixture.data[1]._id);
  });
  it('Выбрасывает ошибку при !response.ok', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });
    await expect(fetchCharacter(1)).rejects.toThrow('Failed to fetch character: 500');
  });
  it('Возвращает null, если API вернул data: []', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 200,
      json: async () => ({
        info: {
          count: 0,
          totalPages: 0,
          previousPage: null,
          nextPage: null,
        },
        data: [],
      }),
    });
    const result = await fetchCharacter(1);
    expect(result).toBe(null);
  });
});

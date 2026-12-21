import type { Character, CharacterResponse } from '../types/types';
const BASE_URL = 'https://api.disneyapi.dev/character';

interface CharactersResponse {
  info: {
    totalPages: number;
  };
  data: CharacterResponse | CharacterResponse[];
}
export interface CharacterDetailResponse {
  data: CharacterResponse | CharacterResponse[];
  info: {
    count: number;
    totalPages: number;
    nextPage: string | null;
    previousPage: string | null;
  };
}

interface CharactersResult {
  characters: Character[];
  totalPages: number;
}
function normalizeCharacter(character: CharacterResponse): Character {
  const { _id, ...rest } = character;

  return {
    ...rest,
    id: _id,
  };
}
export async function fetchCharacters({
  page,
  search,
}: {
  page: number;
  search: string;
}): Promise<CharactersResult> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: '12',
  });

  if (search.trim()) {
    params.set('name', search.trim());
  }

  const response = await fetch(`${BASE_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch characters: ${response.status}`);
  }

  const result: CharactersResponse = await response.json();

  const characters = Array.isArray(result.data) ? result.data : [result.data];

  return {
    characters: characters.map(normalizeCharacter),
    totalPages: result.info.totalPages,
  };
}

export async function fetchCharacter(id: number): Promise<Character | null> {
  const response = await fetch(`${BASE_URL}/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch character: ${response.status}`);
  }

  const result: CharacterDetailResponse = await response.json();

  if (Array.isArray(result.data)) {
    if (result.data.length === 0) {
      return null;
    }

    return normalizeCharacter(result.data[0]);
  }

  return normalizeCharacter(result.data);
}

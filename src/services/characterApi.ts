import type { CharacterResponse } from '../types/character';

const API_URL = 'https://rickandmortyapi.com/api/character';

export async function getCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterResponse> {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (search.trim()) {
    params.set('name', search.trim());
  }

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    signal,
  });

  if (response.status === 404) {
    return {
      info: {
        count: 0,
        pages: 0,
        next: null,
        prev: null,
      },
      results: [],
    };
  }

  if (!response.ok) {
    throw new Error('Failed to load characters. Please try again.');
  }

  const data: CharacterResponse = await response.json();

  return data;
}

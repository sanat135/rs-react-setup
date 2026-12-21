import type { Character } from '../types/character';

const API_URL = 'https://rickandmortyapi.com/api/character';

export async function getCharacterById(id: string, signal: AbortSignal): Promise<Character> {
  if (!/^[1-9]\d*$/u.test(id)) {
    throw new Error('Invalid character ID.');
  }

  const response = await fetch(`${API_URL}/${id}`, {
    signal,
  });

  if (response.status === 404) {
    throw new Error('Character not found.');
  }

  if (!response.ok) {
    throw new Error('Failed to load character details.');
  }

  const data: Character = await response.json();

  return data;
}

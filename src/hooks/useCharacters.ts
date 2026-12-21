import { useEffect, useState } from 'react';
import { getCharacters } from '../services/characterApi';
import type { CharacterResponse } from '../types/character';

interface CharactersState {
  data: CharacterResponse | null;
  loading: boolean;
  error: string | null;
}

export function useCharacters(page: number, search: string) {
  const [state, setState] = useState<CharactersState>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadCharacters() {
      setState({ data: null, loading: true, error: null });

      try {
        const data = await getCharacters(page, search, controller.signal);

        if (!controller.signal.aborted) {
          setState({ data, loading: false, error: null });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setState({
            data: null,
            loading: false,
            error: err instanceof Error ? err.message : 'Something went wrong.',
          });
        }
      }
    }

    void loadCharacters();

    return () => controller.abort();
  }, [page, search]);

  return state;
}

import { useEffect, useState } from 'react';
import { getCharacterById } from '../services/characterDetailsApi';
import type { Character } from '../types/character';

interface DetailsState {
  character: Character | null;
  loading: boolean;
  error: string | null;
}

export function useCharacterDetails(id: string) {
  const [state, setState] = useState<DetailsState>({
    character: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadCharacter() {
      setState({
        character: null,
        loading: true,
        error: null,
      });

      try {
        const character = await getCharacterById(id, controller.signal);

        if (!controller.signal.aborted) {
          setState({ character, loading: false, error: null });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setState({
            character: null,
            loading: false,
            error: err instanceof Error ? err.message : 'Something went wrong.',
          });
        }
      }
    }

    void loadCharacter();

    return () => controller.abort();
  }, [id]);

  return state;
}

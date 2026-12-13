import { useCallback, useState } from 'react';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const storedValue = localStorage.getItem(key);

    if (storedValue === null) {
      return fallback;
    }

    return JSON.parse(storedValue) as T;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, fallback: T) {
  const [initialValue] = useState<T>(() => readStorage(key, fallback));

  const saveValue = useCallback(
    (value: T): boolean => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    [key],
  );

  return [initialValue, saveValue] as const;
}

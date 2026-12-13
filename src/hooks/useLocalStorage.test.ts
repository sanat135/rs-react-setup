import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('useLocalStorage: reading data', () => {
  it('returns fallback when storage is empty', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    expect(result.current[0]).toEqual([]);
  });

  it('reads existing data', () => {
    localStorage.setItem('cities', JSON.stringify(['Dubai', 'Astana']));

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    expect(result.current[0]).toEqual(['Dubai', 'Astana']);
  });

  it('handles invalid JSON', () => {
    localStorage.setItem('cities', 'invalid-json');

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    expect(result.current[0]).toEqual([]);
  });

  it('handles storage access errors', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    expect(result.current[0]).toEqual([]);
  });
});

describe('useLocalStorage: writing data', () => {
  it('saves data successfully', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    const saved = result.current[1](['Dubai']);

    expect(saved).toBe(true);
    expect(localStorage.getItem('cities')).toBe(JSON.stringify(['Dubai']));
  });

  it('overwrites existing data', () => {
    localStorage.setItem('cities', JSON.stringify(['London']));

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    result.current[1](['Astana']);

    expect(localStorage.getItem('cities')).toBe(JSON.stringify(['Astana']));
  });

  it('handles storage write errors', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is full');
    });

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    expect(result.current[1](['Dubai'])).toBe(false);
  });
});

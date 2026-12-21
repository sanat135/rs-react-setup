import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router';

export function SearchBar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [value, setValue] = useState(searchParams.get('search') ?? '');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams(searchParams);

    params.set('page', '1');

    if (value.trim()) {
      params.set('search', value.trim());
    } else {
      params.delete('search');
    }

    setSearchParams(params);
  }

  function handleClear() {
    setValue('');
    setSearchParams({ page: '1' });
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <input
        className="search-input"
        type="search"
        placeholder="Search characters by name..."
        aria-label="Search characters"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />

      <button className="search-button" type="submit">
        Search
      </button>

      <button className="clear-button" type="button" onClick={handleClear}>
        Clear
      </button>
    </form>
  );
}

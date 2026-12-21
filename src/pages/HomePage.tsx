import { Link, Navigate, Outlet, useSearchParams } from 'react-router';
import { CharacterCard } from '../components/CharacterCard';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { useCharacters } from '../hooks/useCharacters';

interface CatalogProps {
  page: number;
  search: string;
}

function Catalog({ page, search }: CatalogProps) {
  const { data, loading, error } = useCharacters(page, search);

  if (loading) {
    return <output className="loading">Loading characters...</output>;
  }

  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }

  if (!data || data.results.length === 0) {
    return (
      <div className="empty-state">
        <h3>No characters found</h3>
        <p>Try another character name or return to the catalog.</p>
        <Link to="/?page=1">Back to catalog</Link>
      </div>
    );
  }

  return (
    <>
      <p className="results-count">{data.info.count} characters found</p>

      <div className="characters-grid">
        {data.results.map((character) => (
          <CharacterCard key={character.id} character={character} />
        ))}
      </div>

      <Pagination page={page} totalPages={data.info.pages} />
    </>
  );
}

export function HomePage() {
  const [searchParams] = useSearchParams();

  const page = searchParams.get('page');
  const search = searchParams.get('search') ?? '';

  if (!page || !/^[1-9]\d*$/u.test(page) || !Number.isSafeInteger(Number(page))) {
    const params = new URLSearchParams(searchParams);

    params.set('page', '1');

    return <Navigate to={{ search: params.toString() }} replace />;
  }

  return (
    <section className="catalog">
      <h2>Characters</h2>

      <p className="catalog-subtitle">Explore the Rick and Morty universe.</p>

      <SearchBar key={search} />

      <div className="catalog-content">
        <div className="catalog-list">
          <Catalog key={`${page}-${search}`} page={Number(page)} search={search} />
        </div>

        <Outlet />
      </div>
    </section>
  );
}

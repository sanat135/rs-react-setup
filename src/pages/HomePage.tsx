import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { selectProducts, selectProductsError, selectProductsStatus } from '../store/selectors';
import { fetchProducts } from '../store/productsSlice';

function useProductFilters() {
  const products = useAppSelector(selectProducts);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = product.title.toLowerCase().includes(query);

      const matchesCategory = category === 'All' || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  return {
    search,
    setSearch,
    category,
    setCategory,
    categories,
    filteredProducts,
  };
}

function Catalog() {
  const { search, setSearch, category, setCategory, categories, filteredProducts } =
    useProductFilters();

  return (
    <>
      <div className="filters">
        <input
          type="search"
          placeholder="Search products..."
          aria-label="Search products"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <p className="results-count">{filteredProducts.length} products found</p>

      <div className="products-grid">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filteredProducts.length === 0 && <p className="message">No products found.</p>}
    </>
  );
}

export function HomePage() {
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);
  const dispatch = useAppDispatch();

  return (
    <section>
      <div className="hero">
        <span className="eyebrow">NOVA STORE / COLLECTION</span>

        <h1>
          Discover your <span>style.</span>
        </h1>

        <p>Everyday essentials. Exceptional choices.</p>
      </div>

      {(status === 'loading' || status === 'idle') && (
        <output className="message">Loading products...</output>
      )}

      {status === 'error' && (
        <div className="message" role="alert">
          <p>{error}</p>

          <button
            type="button"
            className="primary-button"
            onClick={() => void dispatch(fetchProducts())}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'success' && <Catalog />}
    </section>
  );
}

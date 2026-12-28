import { Link } from 'react-router';
import { useAppSelector } from '../hooks/useStore';
import { selectCartCount, selectCartTotal, selectProductsStatus } from '../store/selectors';
import { formatPrice } from '../utils/formatPrice';

export function CartSummary() {
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);
  const status = useAppSelector(selectProductsStatus);

  if (count === 0) {
    return null;
  }

  return (
    <aside className="cart-summary" aria-label="Cart summary">
      <div>
        <span>
          {count} {count === 1 ? 'item' : 'items'}
        </span>

        <strong>{status === 'success' ? formatPrice(total) : 'Total unavailable'}</strong>
      </div>

      <Link to="/cart" className="primary-button">
        View cart →
      </Link>
    </aside>
  );
}

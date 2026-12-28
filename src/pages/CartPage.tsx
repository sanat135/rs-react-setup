import { Link } from 'react-router';
import { CartItem } from '../components/CartItem';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { clearCart } from '../store/cartSlice';
import { fetchProducts } from '../store/productsSlice';
import {
  selectCartCount,
  selectCartProducts,
  selectCartTotal,
  selectProductsStatus,
} from '../store/selectors';
import { formatPrice } from '../utils/formatPrice';

function EmptyCart() {
  return (
    <div className="empty-cart">
      <h2>Your cart is empty</h2>

      <p>Discover something you love.</p>

      <Link to="/" className="primary-button">
        Continue shopping
      </Link>
    </div>
  );
}

function CartContent() {
  const products = useAppSelector(selectCartProducts);
  const total = useAppSelector(selectCartTotal);
  const dispatch = useAppDispatch();

  return (
    <>
      <div className="cart-list">
        {products.map((product) => (
          <CartItem
            key={product.id}
            id={product.id}
            title={product.title}
            image={product.image}
            price={product.price}
            quantity={product.quantity}
            subtotal={product.subtotal}
          />
        ))}
      </div>

      <div className="cart-total">
        <button type="button" className="secondary-button" onClick={() => dispatch(clearCart())}>
          Clear cart
        </button>

        <h2>Total: {formatPrice(total)}</h2>
      </div>

      <Link to="/" className="back-link">
        ← Continue shopping
      </Link>
    </>
  );
}

export function CartPage() {
  const count = useAppSelector(selectCartCount);
  const status = useAppSelector(selectProductsStatus);
  const dispatch = useAppDispatch();

  return (
    <section>
      <h1>Shopping cart</h1>

      {count === 0 && <EmptyCart />}

      {count > 0 && status === 'success' && <CartContent />}

      {count > 0 && (status === 'loading' || status === 'idle') && (
        <output className="message">Loading cart...</output>
      )}

      {count > 0 && status === 'error' && (
        <div role="alert" className="message">
          <p>Unable to load cart details.</p>

          <button
            type="button"
            className="primary-button"
            onClick={() => void dispatch(fetchProducts())}
          >
            Try again
          </button>
        </div>
      )}
    </section>
  );
}

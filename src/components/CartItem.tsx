import { memo } from 'react';
import { useAppDispatch } from '../hooks/useStore';
import { decrementQuantity, incrementQuantity, removeFromCart } from '../store/cartSlice';
import { formatPrice } from '../utils/formatPrice';

interface CartItemProps {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
  subtotal: number;
}

export const CartItem = memo(function CartItem({
  id,
  title,
  price,
  image,
  quantity,
  subtotal,
}: CartItemProps) {
  const dispatch = useAppDispatch();

  return (
    <article className="cart-item">
      <img src={image} alt={title} />

      <div className="cart-item-info">
        <h2>{title}</h2>
        <p>{formatPrice(price)}</p>
      </div>

      <div className="quantity">
        <button
          type="button"
          aria-label={`Decrease quantity of ${title}`}
          onClick={() => dispatch(decrementQuantity(id))}
        >
          −
        </button>

        <span>{quantity}</span>

        <button
          type="button"
          aria-label={`Increase quantity of ${title}`}
          onClick={() => dispatch(incrementQuantity(id))}
        >
          +
        </button>
      </div>

      <strong>{formatPrice(subtotal)}</strong>

      <button
        type="button"
        className="remove-button"
        aria-label={`Remove ${title}`}
        onClick={() => dispatch(removeFromCart(id))}
      >
        ×
      </button>
    </article>
  );
});

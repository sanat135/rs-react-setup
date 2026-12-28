import { memo } from 'react';
import type { Product } from '../types/product';
import { useAppDispatch } from '../hooks/useStore';
import { addToCart } from '../store/cartSlice';
import { formatPrice } from '../utils/formatPrice';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.title} loading="lazy" />
      </div>

      <div className="product-info">
        <div className="product-meta">
          <span>{product.category}</span>

          <span className="rating">★ {product.rating.rate}</span>
        </div>

        <h2>{product.title}</h2>

        <div className="product-footer">
          <strong>{formatPrice(product.price)}</strong>

          <button
            type="button"
            className="primary-button"
            onClick={() => dispatch(addToCart(product.id))}
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
});

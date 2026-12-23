import React from 'react';
import { formatINR } from '../utils/currency';

export default function ProductCard({
  product,
  cartQty,
  isBusy,
  onAddToCart,
  onUpdateQuantity,
  onSelectProduct,
}) {
  const hasDiscount = product.discountPercentage > 0;
  const originalPrice = hasDiscount
    ? product.price / (1 - product.discountPercentage / 100)
    : product.price;
  const outOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-image-btn"
        onClick={() => onSelectProduct(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
        {hasDiscount && (
          <span className="discount-badge">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
      </button>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" title={`Rated ${product.rating} out of 5`}>
            <span className="star" aria-hidden="true">&#9733;</span>
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className="product-title-btn"
          onClick={() => onSelectProduct(product.id)}
        >
          <h3 className="product-title">{product.title}</h3>
        </button>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-group">
            <span className="product-price">{formatINR(product.price)}</span>
            {hasDiscount && (
              <span className="product-original-price">{formatINR(originalPrice)}</span>
            )}
          </div>

          <span className={`stock-label ${outOfStock ? 'out' : product.stock <= 10 ? 'low' : ''}`}>
            {outOfStock ? 'Out of stock' : product.stock <= 10 ? `Only ${product.stock} left` : 'In stock'}
          </span>
        </div>

        <div className="product-actions">
          {cartQty > 0 ? (
            <div className="qty-stepper full-width">
              <button
                type="button"
                className="qty-btn"
                disabled={isBusy}
                onClick={() => onUpdateQuantity(product.id, cartQty - 1)}
                aria-label={`Decrease quantity of ${product.title}`}
              >
                &minus;
              </button>
              <span className="qty-value">{cartQty} in cart</span>
              <button
                type="button"
                className="qty-btn"
                disabled={isBusy || cartQty >= product.stock}
                onClick={() => onUpdateQuantity(product.id, cartQty + 1)}
                aria-label={`Increase quantity of ${product.title}`}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-primary full-width"
              disabled={isBusy || outOfStock}
              onClick={() => onAddToCart(product.id, 1)}
            >
              {isBusy ? 'Adding...' : outOfStock ? 'Unavailable' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

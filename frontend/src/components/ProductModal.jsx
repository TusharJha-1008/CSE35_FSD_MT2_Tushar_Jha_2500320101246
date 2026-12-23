import React, { useEffect, useState } from 'react';
import { getProductById } from '../api/api';
import { formatINR } from '../utils/currency';

export default function ProductModal({ productId, cartQty, isBusy, onClose, onAddToCart }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setQty(1);

    getProductById(productId)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setActiveImage(data.images?.[0] || data.thumbnail || '');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Failed to load product details');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const remainingStock = product ? Math.max(0, product.stock - cartQty) : 0;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-close modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          &times;
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" />
            <p>Loading product details from backend...</p>
          </div>
        )}

        {!loading && error && (
          <div className="modal-state">
            <h3>Error loading product</h3>
            <p>{error}</p>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="modal-content">
            <div className="modal-gallery">
              <div className="modal-main-image-wrap">
                <img
                  src={activeImage || product.thumbnail}
                  alt={product.title}
                  className="modal-main-image"
                />
                {product.discountPercentage > 0 && (
                  <span className="discount-badge">
                    -{Math.round(product.discountPercentage)}%
                  </span>
                )}
              </div>

              {product.images?.length > 1 && (
                <div className="modal-thumbs">
                  {product.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`modal-thumb-btn ${activeImage === imgUrl ? 'active' : ''}`}
                      onClick={() => setActiveImage(imgUrl)}
                    >
                      <img src={imgUrl} alt={`${product.title} view ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-details">
              <div className="product-meta">
                <span className="product-category">{product.category}</span>
                {product.brand && <span className="modal-brand">{product.brand}</span>}
              </div>

              <h2 className="modal-title">{product.title}</h2>

              <div className="modal-rating-row">
                <span className="product-rating">
                  <span className="star" aria-hidden="true">&#9733;</span>
                  {Number(product.rating).toFixed(1)}
                </span>
                <span className="dot-sep">&bull;</span>
                <span className={`stock-label ${product.stock === 0 ? 'out' : product.stock <= 10 ? 'low' : ''}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <div className="modal-price-row">
                <span className="modal-price">{formatINR(product.price)}</span>
                {product.discountPercentage > 0 && (
                  <span className="product-original-price">
                    {formatINR(product.price / (1 - product.discountPercentage / 100))}
                  </span>
                )}
              </div>

              <p className="modal-desc">{product.description}</p>

              <div className="modal-info-list">
                {product.shippingInformation && (
                  <div>
                    <strong>Shipping:</strong> {product.shippingInformation}
                  </div>
                )}
                {product.warrantyInformation && (
                  <div>
                    <strong>Warranty:</strong> {product.warrantyInformation}
                  </div>
                )}
                {product.returnPolicy && (
                  <div>
                    <strong>Returns:</strong> {product.returnPolicy}
                  </div>
                )}
              </div>

              {cartQty > 0 && (
                <p className="modal-in-cart-note">
                  You currently have <strong>{cartQty}</strong> of this item in your cart.
                </p>
              )}

              <div className="modal-actions">
                <div className="qty-stepper">
                  <button
                    type="button"
                    className="qty-btn"
                    disabled={qty <= 1}
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <span className="qty-value">{qty}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    disabled={qty >= Math.max(1, remainingStock)}
                    onClick={() => setQty((prev) => Math.min(Math.max(1, remainingStock), prev + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary flex-1"
                  disabled={isBusy || remainingStock === 0}
                  onClick={async () => {
                    await onAddToCart(product.id, qty);
                    onClose();
                  }}
                >
                  {isBusy
                    ? 'Adding...'
                    : remainingStock === 0
                    ? 'Max Stock in Cart'
                    : `Add to Cart — ${formatINR(product.price * qty)}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

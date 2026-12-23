import React from 'react';
import ProductCard from './ProductCard';

function SkeletonCard() {
  return (
    <div className="product-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-img" />
      <div className="product-body">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line medium" />
        <div className="skeleton skeleton-btn" />
      </div>
    </div>
  );
}

export default function ProductGrid({
  products,
  loading,
  error,
  searchQuery,
  cartMap,
  busyProductId,
  onAddToCart,
  onUpdateQuantity,
  onSelectProduct,
  onRetry,
  onClearSearch,
}) {
  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <h2>Could not load products</h2>
        <p>{error}</p>
        <p className="hint-text">
          Make sure the Express backend server is running at <code>http://localhost:5000</code>.
        </p>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-box">
        <h2>No products found</h2>
        <p>
          {searchQuery
            ? `We couldn't find any matches for "${searchQuery}".`
            : 'No products are available in this category right now.'}
        </p>
        <button type="button" className="btn-secondary" onClick={onClearSearch}>
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          cartQty={cartMap.get(product.id) || 0}
          isBusy={busyProductId === product.id}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onSelectProduct={onSelectProduct}
        />
      ))}
    </div>
  );
}

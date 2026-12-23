import React from 'react';
import SearchBar from './SearchBar';
import { formatINR } from '../utils/currency';

export default function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  cartCount,
  cartTotal,
  onOpenCart,
  onLogoClick,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button type="button" className="brand" onClick={onLogoClick}>
          <span className="brand-mark" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </span>
          <span className="brand-text">CartCraft</span>
        </button>

        <div className="header-search-desktop">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onSubmit={onSearchSubmit}
            onClear={onClearSearch}
          />
        </div>

        <button
          type="button"
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${cartCount} items`}
        >
          <span className="cart-trigger-icon-wrap">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </span>
          <span className="cart-trigger-label">
            <span className="cart-trigger-title">Cart</span>
            <span className="cart-trigger-total">{formatINR(cartTotal)}</span>
          </span>
        </button>
      </div>

      <div className="container header-search-mobile">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          onSubmit={onSearchSubmit}
          onClear={onClearSearch}
        />
      </div>
    </header>
  );
}

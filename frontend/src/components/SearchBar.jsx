import React from 'react';

export default function SearchBar({ value, onChange, onSubmit, onClear }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <svg
        className="search-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>

      <input
        type="text"
        className="search-input"
        placeholder="Search products (e.g. phone, laptop, perfume)..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search products"
      />

      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          &times;
        </button>
      )}

      <button type="submit" className="search-submit">
        Search
      </button>
    </form>
  );
}

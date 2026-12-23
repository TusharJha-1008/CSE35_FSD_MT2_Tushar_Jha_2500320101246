import React from 'react';

function formatCategory(cat) {
  return cat
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function CategoryFilter({ categories, activeCategory, onSelect }) {
  if (!categories.length) return null;

  return (
    <div className="category-strip" role="tablist" aria-label="Filter by category">
      <button
        type="button"
        role="tab"
        aria-selected={activeCategory === 'all'}
        className={`category-pill ${activeCategory === 'all' ? 'active' : ''}`}
        onClick={() => onSelect('all')}
      >
        All Products
      </button>

      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          role="tab"
          aria-selected={activeCategory === cat}
          className={`category-pill ${activeCategory === cat ? 'active' : ''}`}
          onClick={() => onSelect(cat)}
        >
          {formatCategory(cat)}
        </button>
      ))}
    </div>
  );
}

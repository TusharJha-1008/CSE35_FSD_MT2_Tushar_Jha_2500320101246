import React, { useEffect } from 'react';
import CartItem from './CartItem';
import CartSummary from './CartSummary';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  summaryLoading,
  busyItemId,
  clearing,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div
        className={`drawer-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        className={`cart-drawer ${isOpen ? 'open' : ''}`}
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
      >
        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <p className="drawer-subtitle">
              {totalCount === 0
                ? 'Empty'
                : `${totalCount} ${totalCount === 1 ? 'item' : 'items'} (${items.length} unique)`}
            </p>
          </div>

          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button
                type="button"
                className="btn-ghost-danger"
                disabled={clearing}
                onClick={onClearCart}
              >
                {clearing ? 'Clearing...' : 'Clear Cart'}
              </button>
            )}
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close cart"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
              </div>
              <h3>Your cart is empty</h3>
              <p>Browse products and tap "Add to Cart" to get started.</p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  isBusy={busyItemId === item.id || clearing}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
          )}
        </div>

        <CartSummary
          summary={summary}
          loading={summaryLoading}
          itemCount={items.length}
          onCheckout={onCheckout}
        />
      </aside>
    </>
  );
}

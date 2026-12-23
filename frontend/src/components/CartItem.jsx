import React from 'react';
import { formatINR } from '../utils/currency';

export default function CartItem({ item, isBusy, onUpdateQuantity, onRemove }) {
  const lineTotal = formatINR(item.price * item.quantity);
  const atMaxStock = item.stock > 0 && item.quantity >= item.stock;

  return (
    <div className="cart-item">
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-info">
        <div className="cart-item-top">
          <h4 className="cart-item-title">{item.title}</h4>
          <button
            type="button"
            className="cart-remove-btn"
            disabled={isBusy}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from cart`}
            title="Remove item"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </div>

        <p className="cart-item-unit">
          {formatINR(item.price)} each
          {item.discountPercentage > 0 && (
            <span className="cart-item-discount">
              &nbsp;({Math.round(item.discountPercentage)}% off applied in summary)
            </span>
          )}
        </p>

        <div className="cart-item-bottom">
          <div className="qty-stepper compact">
            <button
              type="button"
              className="qty-btn"
              disabled={isBusy}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              &minus;
            </button>
            <span className="qty-value">{item.quantity}</span>
            <button
              type="button"
              className="qty-btn"
              disabled={isBusy || atMaxStock}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <span className="cart-item-total">{lineTotal}</span>
        </div>
      </div>
    </div>
  );
}

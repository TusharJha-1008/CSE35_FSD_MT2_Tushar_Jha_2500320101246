import React from 'react';
import { formatINR } from '../utils/currency';

export default function CartSummary({ summary, loading, itemCount, onCheckout }) {
  if (!summary || itemCount === 0) return null;

  const threshold = summary.freeShippingThreshold || 5000;
  const remainingForFreeShipping = Math.max(0, threshold - summary.discountedSubtotal);
  const progressPct = Math.min(100, (summary.discountedSubtotal / threshold) * 100);

  return (
    <div className="cart-summary">
      <div className="shipping-progress">
        {remainingForFreeShipping === 0 ? (
          <p className="shipping-msg unlocked">You unlocked Free Shipping!</p>
        ) : (
          <p className="shipping-msg">
            Add <strong>{formatINR(remainingForFreeShipping)}</strong> more for Free Shipping
          </p>
        )}
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <dl className={`summary-rows ${loading ? 'is-loading' : ''}`}>
        <div className="summary-row">
          <dt>Subtotal ({summary.totalItems} {summary.totalItems === 1 ? 'item' : 'items'})</dt>
          <dd>{formatINR(summary.subtotal)}</dd>
        </div>

        {summary.totalDiscount > 0 && (
          <div className="summary-row discount-row">
            <dt>Discount Savings</dt>
            <dd>&minus;{formatINR(summary.totalDiscount)}</dd>
          </div>
        )}

        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>{summary.shipping === 0 ? 'Free' : formatINR(summary.shipping)}</dd>
        </div>

        <div className="summary-row">
          <dt>Estimated Tax ({Math.round(summary.taxRate * 100)}%)</dt>
          <dd>{formatINR(summary.tax)}</dd>
        </div>

        <div className="summary-row grand-total">
          <dt>Total</dt>
          <dd>{formatINR(summary.grandTotal)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn-primary full-width checkout-btn"
        onClick={onCheckout}
      >
        Checkout &mdash; {formatINR(summary.grandTotal)}
      </button>
    </div>
  );
}

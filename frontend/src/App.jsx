import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToCart,
  clearCart,
  getCart,
  getCartSummary,
  getProducts,
  removeCartItem,
  searchProducts,
  updateCartItem,
} from './api/api';
import Header from './components/Header';
import CategoryFilter from './components/CategoryFilter';
import ProductGrid from './components/ProductGrid';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';
import { formatINR } from './utils/currency';

export default function App() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const [cartItems, setCartItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [busyProductId, setBusyProductId] = useState(null);
  const [busyCartItemId, setBusyCartItemId] = useState(null);
  const [clearingCart, setClearingCart] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load products (all or searched) strictly via Express backend
  const loadProducts = useCallback(async (query = '') => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const trimmed = query.trim();
      const data = trimmed ? await searchProducts(trimmed) : await getProducts();
      setProducts(Array.isArray(data.products) ? data.products : []);
      setActiveSearch(trimmed);
      setActiveCategory('all');
    } catch (err) {
      setProductsError(err.message || 'Unable to load products');
      setProducts([]);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Sync cart items and pricing summary from Express backend
  const refreshCartSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await getCartSummary();
      setSummary(data);
    } catch (err) {
      console.error('Summary error:', err.message);
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadCart = useCallback(async () => {
    try {
      const data = await getCart();
      setCartItems(Array.isArray(data.items) ? data.items : []);
      await refreshCartSummary();
    } catch (err) {
      console.error('Cart load error:', err.message);
    }
  }, [refreshCartSummary]);

  useEffect(() => {
    loadProducts('');
    loadCart();
  }, [loadProducts, loadCart]);

  // Derived categories & filtered product list
  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(unique).sort();
  }, [products]);

  const displayedProducts = useMemo(() => {
    if (activeCategory === 'all') return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const cartMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => map.set(item.id, item.quantity));
    return map;
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  // Handlers
  const handleSearchSubmit = (value) => {
    loadProducts(value);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveCategory('all');
    if (activeSearch) {
      loadProducts('');
    }
  };

  const handleLogoClick = () => {
    setSearchInput('');
    setActiveCategory('all');
    loadProducts('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = async (productId, quantity = 1) => {
    setBusyProductId(productId);
    try {
      const res = await addToCart(productId, quantity);
      setCartItems(res.cart || []);
      await refreshCartSummary();
      showToast(`Added "${res.item.title}" to cart`);
    } catch (err) {
      showToast(err.message || 'Could not add item', 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleUpdateQuantity = async (id, nextQty) => {
    setBusyProductId(id);
    setBusyCartItemId(id);
    try {
      if (nextQty <= 0) {
        const res = await removeCartItem(id);
        setCartItems(res.cart || []);
        await refreshCartSummary();
        showToast(`Removed "${res.removed?.title || 'item'}" from cart`, 'info');
      } else {
        const res = await updateCartItem(id, nextQty);
        setCartItems(res.cart || []);
        await refreshCartSummary();
      }
    } catch (err) {
      showToast(err.message || 'Could not update quantity', 'error');
    } finally {
      setBusyProductId(null);
      setBusyCartItemId(null);
    }
  };

  const handleRemoveItem = async (id) => {
    setBusyCartItemId(id);
    try {
      const res = await removeCartItem(id);
      setCartItems(res.cart || []);
      await refreshCartSummary();
      showToast(`Removed "${res.removed?.title || 'item'}" from cart`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not remove item', 'error');
    } finally {
      setBusyCartItemId(null);
    }
  };

  const handleClearCart = async () => {
    setClearingCart(true);
    try {
      const res = await clearCart();
      setCartItems(res.cart || []);
      await refreshCartSummary();
      showToast('Cart cleared', 'info');
    } catch (err) {
      showToast(err.message || 'Could not clear cart', 'error');
    } finally {
      setClearingCart(false);
    }
  };

  const handleCheckout = async () => {
    const orderTotal = summary ? formatINR(summary.grandTotal) : '';
    setClearingCart(true);
    try {
      const res = await clearCart();
      setCartItems(res.cart || []);
      await refreshCartSummary();
      setCartOpen(false);
      showToast(`Order placed! Total charged: ${orderTotal}`, 'success');
    } catch (err) {
      showToast(err.message || 'Checkout failed', 'error');
    } finally {
      setClearingCart(false);
    }
  };

  return (
    <div className="app-shell">
      <Header
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
        cartCount={cartCount}
        cartTotal={summary?.grandTotal || 0}
        onOpenCart={() => setCartOpen(true)}
        onLogoClick={handleLogoClick}
      />

      <main className="container main-content">
        <section className="catalog-header">
          <div>
            <h1 className="page-title">
              {activeSearch ? `Search results for "${activeSearch}"` : 'Curated Everyday Goods'}
            </h1>
            <p className="page-subtitle">
              {productsLoading
                ? 'Loading catalog from Express backend...'
                : `${displayedProducts.length} ${displayedProducts.length === 1 ? 'product' : 'products'} available`}
              {activeSearch && (
                <>
                  {' '}
                  &middot;{' '}
                  <button type="button" className="inline-link" onClick={handleClearSearch}>
                    Show all products
                  </button>
                </>
              )}
            </p>
          </div>
        </section>

        {!productsLoading && !productsError && (
          <CategoryFilter
            categories={categories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        )}

        <ProductGrid
          products={displayedProducts}
          loading={productsLoading}
          error={productsError}
          searchQuery={activeSearch}
          cartMap={cartMap}
          busyProductId={busyProductId}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onSelectProduct={setSelectedProductId}
          onRetry={() => loadProducts(activeSearch)}
          onClearSearch={handleClearSearch}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>CartCraft &mdash; React + Express Shopping Cart</p>
          <p className="footer-note">All product and cart requests route through the Express API.</p>
        </div>
      </footer>

      {selectedProductId !== null && (
        <ProductModal
          productId={selectedProductId}
          cartQty={cartMap.get(selectedProductId) || 0}
          isBusy={busyProductId === selectedProductId}
          onClose={() => setSelectedProductId(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        summary={summary}
        summaryLoading={summaryLoading}
        busyItemId={busyCartItemId}
        clearing={clearingCart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

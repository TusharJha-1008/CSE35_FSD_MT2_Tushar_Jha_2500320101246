const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const DUMMY_JSON_BASE = 'https://dummyjson.com';
const USD_TO_INR = Number(process.env.USD_TO_INR) || 85; // 1 USD = ₹85 (override with USD_TO_INR env var)
const TAX_RATE = 0.08; // 8% tax
const FREE_SHIPPING_THRESHOLD = 5000; // Free shipping on orders ₹5,000+
const FLAT_SHIPPING_FEE = 99; // ₹99 flat shipping fee

// Middleware
app.use(cors());
app.use(express.json());

// In-memory shopping cart store
// Each item: { id, title, price, discountPercentage, thumbnail, category, brand, stock, quantity }
let cart = [];

// Lightweight in-memory cache for product lookups (5 min TTL)
const productCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function convertProductToINR(product) {
  if (!product || typeof product !== 'object') return product;
  // Guard against double-conversion
  if (product.currency === 'INR') return product;
  return {
    ...product,
    price: roundCurrency(Number(product.price) * USD_TO_INR),
    currency: 'INR',
  };
}

async function fetchFromDummyJSON(endpoint) {
  const response = await fetch(`${DUMMY_JSON_BASE}${endpoint}`);
  if (!response.ok) {
    const error = new Error(`Upstream API error: ${response.status} ${response.statusText}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

async function getProductDetails(productId) {
  const cached = productCache.get(productId);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }
  const rawProduct = await fetchFromDummyJSON(`/products/${productId}`);
  const product = convertProductToINR(rawProduct);
  productCache.set(productId, { data: product, timestamp: Date.now() });
  return product;
}

function calculateSummary(items) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const uniqueItems = items.length;

  const rawSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const rawDiscount = items.reduce(
    (sum, item) => sum + item.price * item.quantity * ((item.discountPercentage || 0) / 100),
    0
  );

  const subtotal = roundCurrency(rawSubtotal);
  const totalDiscount = roundCurrency(rawDiscount);
  const discountedSubtotal = roundCurrency(subtotal - totalDiscount);

  const shipping =
    totalItems === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = roundCurrency(discountedSubtotal * TAX_RATE);
  const grandTotal = roundCurrency(discountedSubtotal + shipping + tax);

  return {
    currency: 'INR',
    totalItems,
    uniqueItems,
    subtotal,
    totalDiscount,
    discountedSubtotal,
    taxRate: TAX_RATE,
    tax,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    grandTotal,
  };
}

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Shopping Cart Express API is running',
    endpoints: [
      'GET /products',
      'GET /products/search?q=phone',
      'GET /products/:id',
      'POST /cart',
      'GET /cart',
      'PUT /cart/:id',
      'DELETE /cart/:id',
      'DELETE /cart/',
      'GET /cart/summary',
    ],
  });
});

// =========================================================
// PRODUCT ROUTES (proxied from https://dummyjson.com/products)
// =========================================================

// 1. GET /products - Get all products (defaults to limit=100 for a richer catalog)
app.get('/products', async (req, res) => {
  try {
    const params = new URLSearchParams();
    params.set('limit', req.query.limit !== undefined ? String(req.query.limit) : '100');
    if (req.query.skip !== undefined) params.set('skip', String(req.query.skip));
    const queryString = params.toString();

    const data = await fetchFromDummyJSON(`/products?${queryString}`);

    // Convert prices from USD to INR and warm the individual product cache
    const products = Array.isArray(data.products)
      ? data.products.map((product) => {
          const converted = convertProductToINR(product);
          productCache.set(converted.id, { data: converted, timestamp: Date.now() });
          return converted;
        })
      : [];

    res.json({ ...data, currency: 'INR', products });
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(err.status || 502).json({
      error: 'Failed to fetch products from upstream source',
      details: err.message,
    });
  }
});

// 2. GET /products/search?q=phone - Search products
// NOTE: Must be declared BEFORE /products/:id so Express does not treat "search" as an :id
app.get('/products/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  if (!q) {
    return res.status(400).json({ error: 'Query parameter "q" is required' });
  }

  try {
    const data = await fetchFromDummyJSON(`/products/search?q=${encodeURIComponent(q)}`);

    const products = Array.isArray(data.products)
      ? data.products.map((product) => {
          const converted = convertProductToINR(product);
          productCache.set(converted.id, { data: converted, timestamp: Date.now() });
          return converted;
        })
      : [];

    res.json({ ...data, currency: 'INR', products });
  } catch (err) {
    console.error('Error searching products:', err.message);
    res.status(err.status || 502).json({
      error: 'Failed to search products',
      details: err.message,
    });
  }
});

// 3. GET /products/:id - Get product by id
app.get('/products/:id', async (req, res) => {
  const productId = Number(req.params.id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Invalid product ID. Must be a positive integer.' });
  }

  try {
    const product = await getProductDetails(productId);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${productId} not found` });
    }
    console.error(`Error fetching product ${productId}:`, err.message);
    res.status(err.status || 502).json({
      error: 'Failed to fetch product details',
      details: err.message,
    });
  }
});

// =========================================================
// CART ROUTES
// =========================================================

// 4. POST /cart - Add item to cart
app.post('/cart', async (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'A valid positive integer "productId" is required' });
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: '"quantity" must be a positive integer' });
  }

  try {
    const product = await getProductDetails(productId);
    const existingItem = cart.find((item) => item.id === product.id);
    const stock = typeof product.stock === 'number' ? product.stock : Infinity;

    if (existingItem) {
      const nextQuantity = existingItem.quantity + quantity;
      if (nextQuantity > stock) {
        return res.status(400).json({
          error: `Only ${stock} unit(s) of "${product.title}" are in stock`,
        });
      }
      existingItem.quantity = nextQuantity;
      return res.status(200).json({
        message: 'Item quantity updated in cart',
        item: existingItem,
        cart,
      });
    }

    if (quantity > stock) {
      return res.status(400).json({
        error: `Only ${stock} unit(s) of "${product.title}" are in stock`,
      });
    }

    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      currency: 'INR',
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail,
      category: product.category,
      brand: product.brand || '',
      stock: product.stock ?? 0,
      quantity,
    };

    cart.push(newItem);

    return res.status(201).json({
      message: 'Item added to cart',
      item: newItem,
      cart,
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${productId} not found` });
    }
    console.error('Error adding item to cart:', err.message);
    res.status(err.status || 502).json({
      error: 'Failed to add item to cart',
      details: err.message,
    });
  }
});

// 5. GET /cart/summary - Get cart summary (pricing breakdown)
app.get('/cart/summary', (req, res) => {
  res.json(calculateSummary(cart));
});

// 6. GET /cart - Show cart items
app.get('/cart', (req, res) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  res.json({
    items: cart,
    totalItems,
  });
});

// 7. PUT /cart/:id - Update item quantity
app.put('/cart/:id', (req, res) => {
  const itemId = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(itemId) || itemId <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID' });
  }

  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: '"quantity" must be a non-negative integer' });
  }

  const index = cart.findIndex((item) => item.id === itemId);
  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${itemId} not found in cart` });
  }

  // Setting quantity to 0 removes the item from the cart
  if (quantity === 0) {
    const [removed] = cart.splice(index, 1);
    return res.json({
      message: 'Item removed from cart',
      removed,
      cart,
    });
  }

  const item = cart[index];
  if (item.stock > 0 && quantity > item.stock) {
    return res.status(400).json({
      error: `Only ${item.stock} unit(s) of "${item.title}" are in stock`,
    });
  }

  item.quantity = quantity;

  return res.json({
    message: 'Cart item updated',
    item,
    cart,
  });
});

// 8. DELETE /cart/:id - Delete a single item from cart
app.delete('/cart/:id', (req, res) => {
  const itemId = Number(req.params.id);

  if (!Number.isInteger(itemId) || itemId <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID' });
  }

  const index = cart.findIndex((item) => item.id === itemId);
  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${itemId} not found in cart` });
  }

  const [removed] = cart.splice(index, 1);

  return res.json({
    message: 'Item deleted from cart',
    removed,
    cart,
  });
});

// 9. DELETE /cart/ - Delete entire cart (matches both /cart and /cart/)
app.delete('/cart', (req, res) => {
  cart = [];
  return res.json({
    message: 'Cart cleared',
    cart,
  });
});

// 404 fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Export app for testing or start server directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Express server running at http://localhost:${PORT}`);
  });
}

module.exports = app;

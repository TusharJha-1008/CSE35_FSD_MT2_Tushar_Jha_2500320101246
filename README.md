# CartCraft — Responsive Shopping Cart (React + Express)

A full-stack responsive shopping cart application where:
- The **Express backend** (`backend/`) acts as the sole gateway to `https://dummyjson.com/products` and manages cart state + pricing calculations.
- The **React frontend** (`frontend/`) communicates **only** with the Express backend.

## Project Structure

```text
shopping-cart-app/
├── backend/
│   ├── package.json
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── api/
        │   └── api.js
        └── components/
            ├── Header.jsx
            ├── SearchBar.jsx
            ├── CategoryFilter.jsx
            ├── ProductCard.jsx
            ├── ProductGrid.jsx
            ├── ProductModal.jsx
            ├── CartDrawer.jsx
            ├── CartItem.jsx
            ├── CartSummary.jsx
            └── Toast.jsx
```

## Backend API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/products` | Get all products (supports `?limit=` and `?skip=`) |
| `GET` | `/products/search?q=phone` | Search products by query string |
| `GET` | `/products/:id` | Get a single product by ID |
| `POST` | `/cart` | Add item to cart (`{ "productId": 1, "quantity": 1 }`) |
| `GET` | `/cart` | Show current cart items and total item count |
| `PUT` | `/cart/:id` | Update item quantity (`{ "quantity": 2 }`; `0` removes it) |
| `DELETE` | `/cart/:id` | Remove a single item from the cart |
| `DELETE` | `/cart/` | Clear the entire cart |
| `GET` | `/cart/summary` | Get subtotal, discount savings, shipping (free at ₹5,000+, else ₹99), tax (8%), and grand total in INR (`₹`) |

## Getting Started

Requires **Node.js 18+** (uses built-in `fetch` on the backend).

### 1. Start the Express backend

```bash
cd backend
npm install
npm run dev   # or: npm start
```

Runs at `http://localhost:5000`.

### 2. Start the React frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`.

To point the frontend at a different backend URL, set `VITE_API_URL` in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Prices from `https://dummyjson.com/products` (USD) are converted to INR on the Express backend using `USD_TO_INR` (default `85`). Override it if needed:

```bash
USD_TO_INR=86 npm run dev
```

## Quick API Test (curl)

```bash
curl http://localhost:5000/products
curl "http://localhost:5000/products/search?q=phone"
curl http://localhost:5000/products/1
curl -X POST http://localhost:5000/cart -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'
curl http://localhost:5000/cart
curl http://localhost:5000/cart/summary
curl -X PUT http://localhost:5000/cart/1 -H "Content-Type: application/json" -d '{"quantity":3}'
curl -X DELETE http://localhost:5000/cart/1
curl -X DELETE http://localhost:5000/cart/
```

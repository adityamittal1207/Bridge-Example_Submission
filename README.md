# Product Management API

A RESTful API for managing products in an e-commerce marketplace, built with Node.js, Express, and SQLite.

## Prerequisites

- Node.js (v16 or higher)

## Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd product-management-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Seed the database** (optional — populates 10 sample products):
   ```bash
   npm run seed
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

   The API will be available at `http://localhost:3000`.

## API Endpoints

### Create a Product
```
POST /products
Content-Type: application/json

{
  "name": "Wireless Headphones",
  "description": "Noise-cancelling headphones",
  "price": 79.99,
  "stock_quantity": 150
}
```
Returns `201` with the created product.

### List All Products
```
GET /products
```
Returns an array of all products.

**Pagination** (optional):
```
GET /products?page=1&limit=10
```
Returns `{ data: [...], pagination: { page, limit, total, total_pages } }`.

**Filtering** (optional):
```
GET /products?min_price=10&max_price=50
GET /products?min_stock=5&max_stock=100
GET /products?name=headphones
```

### Get a Product by ID
```
GET /products/:id
```
Returns `200` with the product or `404` if not found.

### Update a Product
```
PUT /products/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 99.99
}
```
Supports partial updates. Returns `200` with the updated product.

### Delete a Product
```
DELETE /products/:id
```
Returns `200` with a confirmation message or `404` if not found.

## Validation Rules

- **name**: Required, non-empty string, max 255 characters
- **price**: Required, non-negative number
- **stock_quantity**: Required, non-negative integer

## Running Tests

```bash
npm test
```

Tests use an in-memory SQLite database and cover all CRUD operations, validation, pagination, and filtering.

## Project Structure

```
├── index.js              # Server entry point
├── seed.js               # Database seed script
├── src/
│   ├── app.js            # Express app configuration
│   ├── db.js             # Database connection and schema
│   └── routes/
│       └── products.js   # Product CRUD routes
├── tests/
│   └── products.test.js  # API tests
├── package.json
└── README.md
```

## Trade-offs and Notes

- **SQLite over PostgreSQL**: Used SQLite (via `better-sqlite3`) for zero-config setup and portability. The schema and queries are standard SQL and could be adapted to PostgreSQL with minimal changes.
- **Synchronous database calls**: `better-sqlite3` is synchronous by design, which simplifies the code and is performant for single-server use cases.
- **No authentication**: As specified, no auth mechanisms are implemented.

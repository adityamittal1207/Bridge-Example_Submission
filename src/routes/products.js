const express = require('express');
const { getDb } = require('../db');

const router = express.Router();

// Validation helper
function validateProduct(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
      errors.push('name is required and must be a non-empty string');
    } else if (body.name.trim().length > 255) {
      errors.push('name must be 255 characters or fewer');
    }
  }

  if (!isUpdate || body.price !== undefined) {
    const price = Number(body.price);
    if (body.price === undefined || body.price === null || isNaN(price)) {
      errors.push('price is required and must be a number');
    } else if (price < 0) {
      errors.push('price must be a non-negative number');
    }
  }

  if (!isUpdate || body.stock_quantity !== undefined) {
    const qty = Number(body.stock_quantity);
    if (body.stock_quantity === undefined || body.stock_quantity === null || isNaN(qty)) {
      errors.push('stock_quantity is required and must be a number');
    } else if (!Number.isInteger(qty) || qty < 0) {
      errors.push('stock_quantity must be a non-negative integer');
    }
  }

  return errors;
}

// POST /products - Create a new product
router.post('/', (req, res) => {
  const errors = validateProduct(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { name, description, price, stock_quantity } = req.body;
  const db = getDb();

  const stmt = db.prepare(
    'INSERT INTO products (name, description, price, stock_quantity) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(name.trim(), description || null, Number(price), Number(stock_quantity));

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(product);
});

// GET /products - Retrieve all products (with optional pagination & filtering)
router.get('/', (req, res) => {
  const db = getDb();
  const { page, limit, min_price, max_price, min_stock, max_stock, name } = req.query;

  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  // Filtering
  if (min_price !== undefined) {
    query += ' AND price >= ?';
    params.push(Number(min_price));
  }
  if (max_price !== undefined) {
    query += ' AND price <= ?';
    params.push(Number(max_price));
  }
  if (min_stock !== undefined) {
    query += ' AND stock_quantity >= ?';
    params.push(Number(min_stock));
  }
  if (max_stock !== undefined) {
    query += ' AND stock_quantity <= ?';
    params.push(Number(max_stock));
  }
  if (name !== undefined) {
    query += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }

  query += ' ORDER BY id ASC';

  // Pagination
  const pageNum = parseInt(page) || 1;
  const pageSize = parseInt(limit) || 20;

  if (page !== undefined || limit !== undefined) {
    const offset = (pageNum - 1) * pageSize;

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const { total } = db.prepare(countQuery).get(...params);

    query += ' LIMIT ? OFFSET ?';
    params.push(pageSize, offset);

    const products = db.prepare(query).all(...params);
    return res.json({
      data: products,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        total_pages: Math.ceil(total / pageSize),
      },
    });
  }

  const products = db.prepare(query).all(...params);
  res.json(products);
});

// GET /products/:id - Retrieve a specific product
router.get('/:id', (req, res) => {
  const db = getDb();
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(product);
});

// PUT /products/:id - Update an existing product
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const errors = validateProduct(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const name = req.body.name !== undefined ? req.body.name.trim() : existing.name;
  const description = req.body.description !== undefined ? req.body.description : existing.description;
  const price = req.body.price !== undefined ? Number(req.body.price) : existing.price;
  const stock_quantity = req.body.stock_quantity !== undefined ? Number(req.body.stock_quantity) : existing.stock_quantity;

  db.prepare(
    `UPDATE products SET name = ?, description = ?, price = ?, stock_quantity = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(name, description, price, stock_quantity, req.params.id);

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(product);
});

// DELETE /products/:id - Delete a product
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Product deleted successfully', id: Number(req.params.id) });
});

module.exports = router;

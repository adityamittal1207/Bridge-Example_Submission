const request = require('supertest');
const path = require('path');

// Use in-memory database for tests
process.env.DB_PATH = ':memory:';

const app = require('../src/app');
const { getDb, closeDb } = require('../src/db');

beforeAll(() => {
  getDb();
});

afterAll(() => {
  closeDb();
});

beforeEach(() => {
  const db = getDb();
  db.exec('DELETE FROM products');
});

describe('POST /products', () => {
  test('creates a product with valid data', async () => {
    const res = await request(app).post('/products').send({
      name: 'Test Product',
      description: 'A test product',
      price: 19.99,
      stock_quantity: 10,
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: 'Test Product',
      description: 'A test product',
      price: 19.99,
      stock_quantity: 10,
    });
    expect(res.body.id).toBeDefined();
  });

  test('creates a product without description', async () => {
    const res = await request(app).post('/products').send({
      name: 'No Desc Product',
      price: 5.0,
      stock_quantity: 1,
    });

    expect(res.status).toBe(201);
    expect(res.body.description).toBeNull();
  });

  test('rejects product with missing name', async () => {
    const res = await request(app).post('/products').send({
      price: 10,
      stock_quantity: 5,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  test('rejects product with negative price', async () => {
    const res = await request(app).post('/products').send({
      name: 'Bad Price',
      price: -5,
      stock_quantity: 10,
    });

    expect(res.status).toBe(400);
  });

  test('rejects product with non-integer stock_quantity', async () => {
    const res = await request(app).post('/products').send({
      name: 'Bad Stock',
      price: 10,
      stock_quantity: 2.5,
    });

    expect(res.status).toBe(400);
  });
});

describe('GET /products', () => {
  beforeEach(async () => {
    await request(app).post('/products').send({ name: 'Product A', price: 10, stock_quantity: 5 });
    await request(app).post('/products').send({ name: 'Product B', price: 20, stock_quantity: 15 });
    await request(app).post('/products').send({ name: 'Product C', price: 30, stock_quantity: 25 });
  });

  test('returns all products', async () => {
    const res = await request(app).get('/products');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  test('supports pagination', async () => {
    const res = await request(app).get('/products?page=1&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.pagination.total).toBe(3);
    expect(res.body.pagination.total_pages).toBe(2);
  });

  test('filters by min_price', async () => {
    const res = await request(app).get('/products?min_price=15');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  test('filters by name', async () => {
    const res = await request(app).get('/products?name=Product A');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe('Product A');
  });
});

describe('GET /products/:id', () => {
  test('returns a product by ID', async () => {
    const createRes = await request(app).post('/products').send({
      name: 'Find Me',
      price: 9.99,
      stock_quantity: 3,
    });

    const res = await request(app).get(`/products/${createRes.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Find Me');
  });

  test('returns 404 for non-existent ID', async () => {
    const res = await request(app).get('/products/99999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Product not found');
  });
});

describe('PUT /products/:id', () => {
  let productId;

  beforeEach(async () => {
    const res = await request(app).post('/products').send({
      name: 'Update Me',
      description: 'Original description',
      price: 25.0,
      stock_quantity: 50,
    });
    productId = res.body.id;
  });

  test('updates a product fully', async () => {
    const res = await request(app).put(`/products/${productId}`).send({
      name: 'Updated Name',
      description: 'New description',
      price: 35.0,
      stock_quantity: 100,
    });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Name');
    expect(res.body.price).toBe(35.0);
    expect(res.body.stock_quantity).toBe(100);
  });

  test('partially updates a product', async () => {
    const res = await request(app).put(`/products/${productId}`).send({
      price: 15.0,
    });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Update Me');
    expect(res.body.price).toBe(15.0);
  });

  test('returns 404 for non-existent product', async () => {
    const res = await request(app).put('/products/99999').send({ name: 'Nope' });

    expect(res.status).toBe(404);
  });

  test('rejects invalid update data', async () => {
    const res = await request(app).put(`/products/${productId}`).send({
      price: -10,
    });

    expect(res.status).toBe(400);
  });
});

describe('DELETE /products/:id', () => {
  test('deletes a product', async () => {
    const createRes = await request(app).post('/products').send({
      name: 'Delete Me',
      price: 5,
      stock_quantity: 1,
    });

    const res = await request(app).delete(`/products/${createRes.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Product deleted successfully');

    const getRes = await request(app).get(`/products/${createRes.body.id}`);
    expect(getRes.status).toBe(404);
  });

  test('returns 404 for non-existent product', async () => {
    const res = await request(app).delete('/products/99999');

    expect(res.status).toBe(404);
  });
});

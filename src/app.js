const express = require('express');
const productsRouter = require('./routes/products');

const app = express();

app.use(express.json());

app.use('/products', productsRouter);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Product Management API' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;

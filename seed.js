const { getDb, closeDb } = require('./src/db');

const products = [
  { name: 'Wireless Bluetooth Headphones', description: 'Noise-cancelling over-ear headphones with 30hr battery life', price: 79.99, stock_quantity: 150 },
  { name: 'USB-C Charging Cable', description: '6ft braided USB-C to USB-C fast charging cable', price: 12.99, stock_quantity: 500 },
  { name: 'Mechanical Keyboard', description: 'RGB backlit mechanical keyboard with Cherry MX switches', price: 129.99, stock_quantity: 75 },
  { name: 'Laptop Stand', description: 'Adjustable aluminum laptop stand for ergonomic viewing', price: 39.99, stock_quantity: 200 },
  { name: 'Portable SSD 1TB', description: 'High-speed external solid state drive with USB 3.2', price: 89.99, stock_quantity: 120 },
  { name: 'Webcam HD 1080p', description: 'Full HD webcam with built-in microphone and auto-focus', price: 49.99, stock_quantity: 300 },
  { name: 'Mouse Pad XL', description: 'Extended gaming mouse pad with non-slip rubber base', price: 14.99, stock_quantity: 400 },
  { name: 'Smart LED Desk Lamp', description: 'Dimmable LED desk lamp with USB charging port', price: 34.99, stock_quantity: 180 },
  { name: 'Wireless Mouse', description: 'Ergonomic wireless mouse with silent click and long battery', price: 24.99, stock_quantity: 350 },
  { name: 'Monitor Arm Mount', description: 'Single monitor desk mount arm supporting up to 32 inches', price: 59.99, stock_quantity: 90 },
];

const db = getDb();

const stmt = db.prepare(
  'INSERT INTO products (name, description, price, stock_quantity) VALUES (?, ?, ?, ?)'
);

const insertMany = db.transaction((items) => {
  for (const item of items) {
    stmt.run(item.name, item.description, item.price, item.stock_quantity);
  }
});

// Clear existing data and re-seed
db.exec('DELETE FROM products');
insertMany(products);

console.log(`Seeded ${products.length} products into the database.`);
closeDb();

const app = require('./src/app');
const { getDb } = require('./src/db');

const PORT = process.env.PORT || 3000;

// Initialize database on startup
getDb();

app.listen(PORT, () => {
  console.log(`Product Management API running on http://localhost:${PORT}`);
});

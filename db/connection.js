const mongoose = require('mongoose');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'mongodb://localhost:27017/hw06-email';

const db = mongoose.connect(dbHost, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

db.then(() => {
  console.log('Database connection successful');
}).catch((err) => {
  console.log('Database connection error:', err);
  process.exit(1);
});

module.exports = db;

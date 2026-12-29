require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', productRoutes);

// Catch-all 404 for unknown URLs
app.use((req, res) => {
  res.status(404).render('error', {
    pageTitle: 'Page not found — BeanCo',
    activePage: '',
    status: 404,
    heading: 'Page not found',
    message: 'The page you are looking for does not exist.'
  });
});

// 4-argument error-handling middleware (must be registered last)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    pageTitle: 'Server error — BeanCo',
    activePage: '',
    status: 500,
    heading: 'Server error',
    message: 'Something went wrong while processing your request.'
  });
});

async function start() {
  if (!process.env.MONGO_URI) {
    console.error('Missing MONGO_URI in .env');
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();

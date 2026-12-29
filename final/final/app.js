require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const mongoose = require('mongoose');

const { requestLogger, attachLocals } = require('./middleware/custom');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Custom request logger middleware
app.use(requestLogger);

if (!process.env.SESSION_SECRET) {
  console.error('Missing SESSION_SECRET in .env');
  process.exit(1);
}

app.use(
  session({
    name: 'beanco.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000 // 1 hour
    }
  })
);
app.use(flash());

// Custom locals middleware (cartCount badge + one-time flash alerts on every page)
app.use(attachLocals);

app.use('/', productRoutes);
app.use('/cart', cartRoutes);

app.use((req, res) => {
  res.status(404).render('error', {
    pageTitle: 'Page not found — BeanCo',
    activePage: '',
    status: 404,
    heading: 'Page not found',
    message: 'The page you are looking for does not exist.'
  });
});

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

const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    res.render('index', {
      pageTitle: 'BeanCo — Specialty Coffee Roasters',
      activePage: 'home',
      products
    });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).render('error', {
        pageTitle: 'Product not found — BeanCo',
        activePage: 'product',
        status: 404,
        heading: 'Product not found',
        message: 'The coffee product you requested does not exist.'
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).render('error', {
        pageTitle: 'Product not found — BeanCo',
        activePage: 'product',
        status: 404,
        heading: 'Product not found',
        message: 'The coffee product you requested does not exist.'
      });
    }

    res.render('product', {
      pageTitle: `${product.name} — BeanCo`,
      activePage: 'product',
      product
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

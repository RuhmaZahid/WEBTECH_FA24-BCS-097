const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();
const MAX_PER_PRODUCT = 5; // Q = (97 mod 5) + 3 = 5 for FA24-BCS-097

function getSessionCart(req) {
  if (!Array.isArray(req.session.cart)) {
    req.session.cart = [];
  }
  return req.session.cart;
}

function getSafeRedirectTarget(req) {
  const referer = req.get('Referer');
  if (!referer) return '/';
  try {
    const parsed = new URL(referer);
    const expectedHost = req.get('host');
    if (parsed.host === expectedHost) {
      return `${parsed.pathname}${parsed.search}` || '/';
    }
  } catch (_) {
    // Fallback if Referer is malformed
  }
  return '/';
}

router.post('/add/:id', async (req, res, next) => {
  const redirectTo = getSafeRedirectTarget(req);

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('error', 'Invalid product ID.');
      return res.redirect(303, redirectTo);
    }

    const product = await Product.findById(id);
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect(303, redirectTo);
    }

    if (product.stock <= 0) {
      req.flash('error', `${product.name} is out of stock (limit: 0).`);
      return res.redirect(303, redirectTo);
    }

    const rawQty = Number.parseInt(req.body.qty, 10);
    const requestedQty = Number.isNaN(rawQty) || rawQty < 1 ? 1 : rawQty;

    const effectiveLimit = Math.min(MAX_PER_PRODUCT, product.stock);
    const cart = getSessionCart(req);
    const existingItem = cart.find((item) => item.productid === id);
    const currentQty = existingItem ? existingItem.qty : 0;

    if (currentQty + requestedQty > effectiveLimit) {
      const reason =
        product.stock < MAX_PER_PRODUCT
          ? `stock limit of ${product.stock}`
          : `cart limit of ${MAX_PER_PRODUCT}`;
      req.flash(
        'error',
        `Cannot add ${requestedQty} more of ${product.name}; maximum allowed is ${reason}.`
      );
      return res.redirect(303, redirectTo);
    }

    if (existingItem) {
      existingItem.qty += requestedQty;
    } else {
      cart.push({ productid: id, qty: requestedQty });
    }

    req.session.cart = cart;
    req.flash('success', `${product.name} added to cart`);
    return res.redirect(303, redirectTo);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

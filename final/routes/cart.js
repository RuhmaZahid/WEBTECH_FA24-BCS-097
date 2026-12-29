const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const MAX_PER_PRODUCT = 5; // Q = (97 mod 5) + 3 = 5 for FA24-BCS-097
const SHIPPING_FEE = 200;
const FREE_SHIPPING_THRESHOLD = 9700; // T = 9700 for FA24-BCS-097

function getSessionCart(req) {
  if (!Array.isArray(req.session.cart)) {
    req.session.cart = [];
  }
  return req.session.cart;
}

function getSafeRedirectTarget(req) {
  const referer = req.get("Referer");
  if (!referer) return "/";
  try {
    const parsed = new URL(referer);
    const expectedHost = req.get("host");
    if (parsed.host === expectedHost) {
      return `${parsed.pathname}${parsed.search}` || "/";
    }
  } catch (_) {
    // Fallback if Referer is malformed
  }
  return "/";
}

router.get("/", async (req, res, next) => {
  try {
    const rawCart = Array.isArray(req.session.cart) ? req.session.cart : [];

    const validEntries = rawCart.filter(
      (item) =>
        item &&
        mongoose.Types.ObjectId.isValid(item.productid) &&
        Number(item.qty) > 0,
    );

    const uniqueIds = [
      ...new Set(validEntries.map((item) => String(item.productid))),
    ];

    if (uniqueIds.length === 0) {
      req.session.cart = [];
      return res.render("cart", {
        pageTitle: "Your Cart — BeanCo",
        activePage: "cart",
        items: [],
        subtotal: 0,
        shipping: 0,
        total: 0,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        amountToFreeShipping: FREE_SHIPPING_THRESHOLD,
        maxPerProduct: MAX_PER_PRODUCT,
      });
    }

    const products = await Product.find({ _id: { $in: uniqueIds } }).lean();
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    let removedDeletedProduct = false;
    const syncedCart = [];

    const items = validEntries
      .map((entry) => {
        const product = productMap.get(String(entry.productid));
        if (!product) {
          removedDeletedProduct = true;
          return null;
        }

        const clampedQty = Math.min(
          Number(entry.qty),
          MAX_PER_PRODUCT,
          Number(product.stock || 0),
        );
        if (clampedQty <= 0) {
          removedDeletedProduct = true;
          return null;
        }

        syncedCart.push({ productid: String(product._id), qty: clampedQty });

        const unitPrice = Number(product.price);
        const lineTotal = unitPrice * clampedQty;

        return {
          product,
          qty: clampedQty,
          unitPrice,
          lineTotal,
        };
      })
      .filter(Boolean);

    req.session.cart = syncedCart;

    if (removedDeletedProduct) {
      req.flash("error", "Some unavailable items were removed from your cart.");
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping =
      subtotal === 0
        ? 0
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : SHIPPING_FEE;
    const total = subtotal + shipping;
    const amountToFreeShipping = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD - subtotal,
    );

    return res.render("cart", {
      pageTitle: "Your Cart — BeanCo",
      activePage: "cart",
      items,
      subtotal,
      shipping,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping,
      maxPerProduct: MAX_PER_PRODUCT,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/add/:id", async (req, res, next) => {
  const redirectTo = getSafeRedirectTarget(req);

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash("error", "Invalid product ID.");
      return res.redirect(303, redirectTo);
    }

    const product = await Product.findById(id);
    if (!product) {
      req.flash("error", "Product not found.");
      return res.redirect(303, redirectTo);
    }

    if (product.stock <= 0) {
      req.flash("error", `${product.name} is out of stock (limit: 0).`);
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
        "error",
        `Cannot add ${requestedQty} more of ${product.name}; maximum allowed is ${reason}.`,
      );
      return res.redirect(303, redirectTo);
    }

    if (existingItem) {
      existingItem.qty += requestedQty;
    } else {
      cart.push({ productid: id, qty: requestedQty });
    }

    req.session.cart = cart;
    req.flash("success", `${product.name} added to cart`);
    return res.redirect(303, redirectTo);
  } catch (err) {
    return next(err);
  }
});

router.post("/update/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash("error", "Invalid product ID.");
      return res.redirect(303, "/cart");
    }

    const cart = getSessionCart(req);
    const existingIndex = cart.findIndex((item) => item.productid === id);

    if (existingIndex === -1) {
      req.flash("error", "Item not found in your cart.");
      return res.redirect(303, "/cart");
    }

    const parsedQty = Number.parseInt(req.body.qty, 10);
    if (Number.isNaN(parsedQty)) {
      req.flash("error", "Please enter a valid quantity.");
      return res.redirect(303, "/cart");
    }

    if (parsedQty <= 0) {
      cart.splice(existingIndex, 1);
      req.session.cart = cart;
      req.flash("success", "Item removed from cart.");
      return res.redirect(303, "/cart");
    }

    const product = await Product.findById(id);
    if (!product || product.stock <= 0) {
      cart.splice(existingIndex, 1);
      req.session.cart = cart;
      req.flash(
        "error",
        "That product is no longer available and was removed from your cart.",
      );
      return res.redirect(303, "/cart");
    }

    const effectiveLimit = Math.min(MAX_PER_PRODUCT, product.stock);
    if (parsedQty > effectiveLimit) {
      const reason =
        product.stock < MAX_PER_PRODUCT
          ? `stock limit of ${product.stock}`
          : `cart limit of ${MAX_PER_PRODUCT}`;
      req.flash(
        "error",
        `Cannot set ${product.name} to ${parsedQty}; maximum allowed is ${reason}.`,
      );
      return res.redirect(303, "/cart");
    }

    cart[existingIndex].qty = parsedQty;
    req.session.cart = cart;
    req.flash(
      "success",
      `Updated quantity for ${product.name} to ${parsedQty}.`,
    );
    return res.redirect(303, "/cart");
  } catch (err) {
    return next(err);
  }
});

router.post("/remove/:id", (req, res) => {
  const { id } = req.params;
  const cart = getSessionCart(req);
  const initialLength = cart.length;

  req.session.cart = cart.filter((item) => item.productid !== id);

  if (req.session.cart.length < initialLength) {
    req.flash("success", "Item removed from cart.");
  } else {
    req.flash("error", "Item was not in your cart.");
  }

  return res.redirect(303, "/cart");
});

router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Cart cleared.");
  return res.redirect(303, "/cart");
});

module.exports = router;

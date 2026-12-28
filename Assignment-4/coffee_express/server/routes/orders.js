const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// POST /api/orders (protected)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { items, deliveryDetails } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order items array is required." });
    }

    const requiredDeliveryFields = ["fullName", "email", "phone", "streetAddress", "city", "postalCode"];
    if (!deliveryDetails || requiredDeliveryFields.some((field) => !String(deliveryDetails[field] || "").trim())) {
      return res.status(400).json({ error: "Complete delivery details are required." });
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(String(deliveryDetails.email).trim())) {
      return res.status(400).json({ error: "A valid delivery email is required." });
    }

    const resolvedItems = [];
    let totalAmount = 0;

    for (const rawItem of items) {
      const qty = Number(rawItem.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ error: "Each item must have a valid quantity >= 1." });
      }

      const id = String(rawItem.productId || rawItem._id || rawItem.id || "");
      let product = null;

      if (mongoose.Types.ObjectId.isValid(id)) {
        product = await Product.findById(id);
      } else if (/^\d+$/.test(id)) {
        product = await Product.findOne({ legacyId: Number(id) });
      }

      if (!product) {
        return res.status(404).json({ error: `Product not found for ID: ${id}` });
      }

      const linePrice = Number(product.price);
      totalAmount += linePrice * qty;

      resolvedItems.push({
        product: product._id,
        name: product.name,
        price: linePrice,
        quantity: qty
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: resolvedItems,
      deliveryDetails: {
        fullName: String(deliveryDetails.fullName).trim(),
        email: String(deliveryDetails.email).trim().toLowerCase(),
        phone: String(deliveryDetails.phone).trim(),
        streetAddress: String(deliveryDetails.streetAddress).trim(),
        city: String(deliveryDetails.city).trim(),
        postalCode: String(deliveryDetails.postalCode).trim()
      },
      totalAmount: Number(totalAmount.toFixed(2)),
      status: "confirmed"
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/mine (protected)
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

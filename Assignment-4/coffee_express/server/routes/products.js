const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.roast) {
      filter.roastLevel = new RegExp(`^${req.query.roast}$`, "i");
    }
    if (req.query.search) {
      filter.name = new RegExp(req.query.search, "i");
    }

    const products = await Product.find(filter).sort({ legacyId: 1, createdAt: 1 });
    res.status(200).json({ products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    } else if (/^\d+$/.test(id)) {
      product = await Product.findOne({ legacyId: Number(id) });
    } else {
      return res.status(400).json({ error: "Invalid product ID format." });
    }

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.status(200).json({ product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

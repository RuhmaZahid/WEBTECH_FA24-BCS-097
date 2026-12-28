const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true }, // preserves numeric IDs like /products/1 if present
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "coffee", trim: true },
    shortDesc: { type: String, default: "", trim: true },
    alt: { type: String, default: "", trim: true },
    origin: { type: String, default: "Single Origin", trim: true },
    roastLevel: { type: String, default: "Medium", trim: true },
    tastingNotes: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 25, min: 0 },
    image: { type: String, default: "" },
    description: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);

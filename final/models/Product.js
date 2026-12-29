const mongoose = require('mongoose');

const CATEGORIES = [
  'Light Roast',
  'Medium Roast',
  'Dark Roast',
  'Espresso Roast'
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    category: {
      type: String,
      required: true,
      enum: CATEGORIES
    },
    image: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 10
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;

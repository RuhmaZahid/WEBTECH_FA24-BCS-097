const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const Product = require("./models/Product");

function loadRawProducts() {
  const jsPath = path.join(__dirname, "..", "data", "products.js");

  if (!fs.existsSync(jsPath)) {
    throw new Error("Could not find data/products.js");
  }

  const exported = require(jsPath);

  return Array.isArray(exported)
    ? exported
    : exported.products || [];
}

function normalizeProduct(item, index) {
  const priceNum = Number(item.price);
  const description = String(item.description || item.shortDesc || "").trim();
  return {
    legacyId: Number.isFinite(Number(item.id)) ? Number(item.id) : index + 1,
    name: String(item.name || item.title || `Coffee #${index + 1}`).trim(),
    category: String(item.category || item.origin || "coffee").trim(),
    shortDesc: String(item.shortDesc || item.description || "").trim(),
    alt: String(item.alt || item.name || "").trim(),
    origin: String(item.origin || "Single Origin").trim(),
    roastLevel: String(item.roastLevel || item.roast || "Medium").trim(),
    tastingNotes: Array.isArray(item.tastingNotes)
      ? item.tastingNotes
      : typeof item.notes === "string"
        ? item.notes.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    price: Number.isFinite(priceNum) ? priceNum : 0,
    stock: Number.isFinite(Number(item.stock)) ? Number(item.stock) : 25,
    image: String(item.image || item.img || "").trim(),
    description
  };
}


async function seed() {
  try {
    await connectDB();

    const rawItems = loadRawProducts();
    if (!rawItems.length) {
      throw new Error("Product source file is empty.");
    }

    const normalized = rawItems.map(normalizeProduct);

    // Upsert by legacyId + name so re-running seed stays idempotent
    for (const doc of normalized) {
      await Product.findOneAndUpdate(
        { legacyId: doc.legacyId, name: doc.name },
        { $set: doc },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const count = await Product.countDocuments();
    console.log(`Seeded/synced ${normalized.length} products. Total in DB: ${count}`);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();

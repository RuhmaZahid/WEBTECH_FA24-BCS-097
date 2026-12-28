const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const expressLayouts = require("express-ejs-layouts");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const requestLogger = require("./middleware/logger");
const Product = require("./models/Product");

const productRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");

const app = express();
const PORT = process.env.PORT || 5000;
const PROJECT_ROOT = path.join(__dirname, "..");

// View engine & layouts
app.set("view engine", "ejs");
app.set("views", path.join(PROJECT_ROOT, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

// Core & custom middleware
app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend assets
app.use(express.static(path.join(PROJECT_ROOT, "public")));

// Default EJS template locals
app.use((req, res, next) => {
  res.locals.title = "BeanCo — Specialty Coffee";
  res.locals.activePage = "";
  next();
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", database: "mongodb" });
});

// REST API routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// EJS page routes
app.get("/", (req, res) => {
  res.render("index", {
    title: "BeanCo — Specialty Coffee",
    activePage: "home",
  });
});

// Optional: redirect or render index if someone visits /products directly
app.get("/products", (req, res) => {
  res.redirect("/");
});

app.get("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = null;

    if (/^\d+$/.test(id)) {
      const numId = Number(id);
      product = await Product.findOne({ legacyId: numId }).lean();

      // Fallback if legacyId wasn't saved: match by deterministic seed order
      if (!product) {
        const ordered = await Product.find({}).sort({ createdAt: 1, _id: 1 }).lean();
        product = ordered[numId - 1] || null;
      }
    }

    if (!product && mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id).lean();
    }

    if (!product) {
      return res.status(404).render("not-found", {
        title: "Product Not Found",
        activePage: "product",
      });
    }

    // Normalize fields in case product.ejs reads legacy names
    const normalizedProduct = {
      ...product,
      id: product.legacyId ?? product._id,
      roast: product.roast || product.roastLevel || "Medium",
      detailImage: product.detailImage || product.image || "/images/placeholder.jpg",
      overview: product.overview || product.description || product.shortDesc || "",
      tastingNotes: Array.isArray(product.tastingNotes)
        ? product.tastingNotes.join(", ")
        : product.tastingNotes || "",
      heritage: Array.isArray(product.heritage)
        ? product.heritage
        : product.description
          ? [product.description]
          : [],
    };

    res.render("product", {
      title: `${normalizedProduct.name} — BeanCo`,
      activePage: "product",
      product: normalizedProduct,
    });
  } catch (err) {
    next(err);
  }
});


// 404 handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

// 404 handler for unknown page routes
app.use((req, res) => {
  res.status(404).render("not-found", {
    title: "Page Not Found",
    activePage: "",
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "Duplicate record conflict." });
  }

  const statusCode = err.statusCode || 500;
  if (req.originalUrl.startsWith("/api")) {
    return res.status(statusCode).json({
      error: err.message || "Internal server error.",
    });
  }

  res.status(statusCode).render("not-found", {
    title: "Something Went Wrong",
    activePage: "",
  });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();

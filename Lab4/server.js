import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors());

const PRODUCTS = [
  { id: 1, name: "Wireless Mechanical Keyboard", price: 79.99 },
  { id: 2, name: "Ergonomic Vertical Mouse", price: 44.5 },
  { id: 3, name: "USB-C Hub Dock", price: 59.0 },
  { id: 4, name: "27-inch IPS Monitor", price: 229.99 },
  { id: 5, name: "Noise-Cancelling Headphones", price: 149.0 },
  { id: 6, name: "Webcam 1080p", price: 54.99 }
];

app.get("/api/products", (req, res) => {
  res.status(200).json(PRODUCTS);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/api/products`);
});

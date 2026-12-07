const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const products = require("./data/products");

const app = express();

app.set("view engine", "ejs");
app.set("views", "./views");

app.use(expressLayouts);
app.set("layout", "layout");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.render("index", {
    title: "BeanCo — Specialty Coffee Roasters",
    activePage: "home",
    products,
  });
});

app.get("/products/:id", (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).render("not-found", {
      title: "Coffee Not Found — BeanCo",
      activePage: "product",
    });
  }
  res.render("product", {
    title: `${product.name} — BeanCo`,
    activePage: "product",
    product,
  });
});

app.get("/product", (req, res) => {
  res.redirect("/products/1");
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`BeanCo Express server running at http://localhost:${PORT}`);
});

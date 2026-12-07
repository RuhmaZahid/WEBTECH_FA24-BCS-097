document.addEventListener("DOMContentLoaded", () => {
  const productGrid = document.getElementById("productGrid");
  const productCount = document.getElementById("productCount");
  const noProductsMsg = document.getElementById("noProductsMsg");

  if (!productGrid) return;

  async function loadProducts() {
    try {
      const response = await fetch("/products.json");
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const products = await response.json();
      window.loadedProducts = Array.isArray(products) ? products : [];

      if (window.loadedProducts.length === 0) {
        if (productCount) productCount.textContent = "0 specialty coffees";
        if (noProductsMsg) noProductsMsg.classList.remove("d-none");
        return;
      }

      renderProductGrid(window.loadedProducts);

      if (productCount) {
        productCount.textContent = `${window.loadedProducts.length} specialty coffees`;
      }

      document.dispatchEvent(
        new CustomEvent("productsRendered", {
          detail: { products: window.loadedProducts },
        })
      );
    } catch (error) {
      console.error("Failed to fetch /products.json:", error);
      window.loadedProducts = [];
      if (productCount) {
        productCount.textContent = "Unable to load coffees";
      }
      productGrid.innerHTML = `
        <div class="col-12 text-center py-4">
          <p class="text-danger mb-0">Could not load product catalog. Please refresh and try again.</p>
        </div>
      `;
    }
  }

  function renderProductGrid(products) {
    productGrid.innerHTML = products
      .map(
        (product) => `
          <div class="col-12 col-sm-6 col-lg-3 product-item" data-category="${product.category}" data-id="${product.id}">
            <div class="product-card">
              <div class="product-img-wrap">
                <img
                  src="${product.image}"
                  alt="${product.alt || product.name}"
                  loading="lazy"
                />
              </div>
              <div class="product-body">
                <span class="roast-badge">${product.roast}</span>
                <p class="product-name">
                  <a href="/products/${product.id}">${product.name}</a>
                </p>
                <p class="product-desc">
                  ${product.shortDesc}
                </p>
                <div class="product-footer">
                  <span class="product-price">Rs${Number(product.price).toFixed(2)}</span>
                  <button type="button" class="btn-add" data-id="${product.id}">Add to Cart</button>
                </div>
              </div>
            </div>
          </div>
        `
      )
      .join("");
  }

  loadProducts();
});
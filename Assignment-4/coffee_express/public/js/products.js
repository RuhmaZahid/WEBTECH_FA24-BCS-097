function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  const productGrid = document.getElementById("productGrid");
  const productCount = document.getElementById("productCount");
  const noProductsMsg = document.getElementById("noProductsMsg");

  if (!productGrid) return;

  async function loadProducts() {
    try {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();
      const products = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
          ? data.products
          : [];

      window.loadedProducts = products;

      if (window.loadedProducts.length === 0) {
        if (productCount) productCount.textContent = "0 specialty coffees";
        if (noProductsMsg) noProductsMsg.classList.remove("d-none");
        return;
      }

      if (noProductsMsg) noProductsMsg.classList.add("d-none");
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
      console.error("Failed to fetch /api/products:", error);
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
      .map((product) => {
        const productId = product.legacyId ?? product.id ?? product._id;
        const mongoId = product._id || "";
        const name = product.name || "Specialty Coffee";
        const price = Number(product.price) || 0;
        const image = product.image || product.detailImage || "/images/placeholder.jpg";
        const roast = product.roast || product.roastLevel || "Medium";
        const shortDesc = product.shortDesc || product.description || "";
        const category = product.category || product.origin || "coffee";

        return `
          <div class="col-12 col-sm-6 col-lg-3 product-item" data-category="${escapeHtml(category)}" data-id="${escapeHtml(productId)}">
            <div class="product-card">
              <div class="product-img-wrap">
                <img
                  src="${escapeHtml(image)}"
                  alt="${escapeHtml(product.alt || name)}"
                  loading="lazy"
                />
              </div>
              <div class="product-body">
                <span class="roast-badge">${escapeHtml(roast)}</span>
                <p class="product-name">
                  <a href="/products/${encodeURIComponent(String(productId))}">${escapeHtml(name)}</a>
                </p>
                <p class="product-desc">
                  ${escapeHtml(shortDesc)}
                </p>
                <div class="product-footer">
                  <span class="product-price">Rs${price.toFixed(2)}</span>
                  <button
                    type="button"
                    class="btn-add"
                    data-id="${escapeHtml(productId)}"
                    data-mongo-id="${escapeHtml(mongoId)}"
                    data-name="${escapeHtml(name)}"
                    data-price="${price}"
                    data-image="${escapeHtml(image)}"
                    data-roast="${escapeHtml(roast)}"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  loadProducts();
});

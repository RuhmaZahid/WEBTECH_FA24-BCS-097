document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const sortPriceBtn = document.getElementById("sortPriceBtn");
  const productGrid = document.getElementById("productGrid");
  const productCount = document.getElementById("productCount");
  const noProductsMsg = document.getElementById("noProductsMsg");
  const radioButtons = document.querySelectorAll(".filter-radio");

  if (!productGrid) return;

  const effectiveThreshold = 1900;
  let productItems = [];
  let sortState = 0;
  let isInitialized = false;

  function getPriceValue(item) {
    const priceEl = item.querySelector(".product-price");
    if (!priceEl) return 0;
    return parseFloat(priceEl.textContent.replace(/[^0-9.]/g, "")) || 0;
  }

  function addPremiumBadges() {
    productItems.forEach((item) => {
      const priceVal = getPriceValue(item);
      if (priceVal > effectiveThreshold) {
        const badgeContainer = item.querySelector(".product-body");
        if (badgeContainer && !badgeContainer.querySelector(".premium-badge")) {
          const pBadge = document.createElement("span");
          pBadge.className = "premium-badge ms-2";
          pBadge.textContent = "Premium";
          badgeContainer.insertBefore(pBadge, badgeContainer.firstChild);
        }
      }
    });
  }

  function updateProductCount(visibleCount, totalCount) {
    if (!productCount) return;

    const noun = visibleCount === 1 ? "specialty coffee" : "specialty coffees";
    if (visibleCount === totalCount) {
      productCount.textContent = `${visibleCount} ${noun}`;
    } else {
      productCount.textContent = `${visibleCount} of ${totalCount} ${noun}`;
    }
  }

  function applySortOrder() {
    const sorted = [...productItems].sort((a, b) => {
      const idxA = Number(a.dataset.defaultIndex || 0);
      const idxB = Number(b.dataset.defaultIndex || 0);
      if (sortState === 0) return idxA - idxB;

      const priceA = getPriceValue(a);
      const priceB = getPriceValue(b);

      if (sortState === 1) return priceA - priceB;
      if (sortState === 2) return priceB - priceA;
      return idxA - idxB;
    });

    sorted.forEach((item) => {
      productGrid.appendChild(item);
    });
  }

  function filterAndSearchProducts() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

    let activeCategory = "all";
    radioButtons.forEach((radio) => {
      if (radio.checked) {
        const id = radio.id;
        if (id === "cat-light") activeCategory = "light";
        else if (id === "cat-medium") activeCategory = "medium";
        else if (id === "cat-dark") activeCategory = "dark";
        else if (id === "cat-espresso") activeCategory = "espresso";
      }
    });

    let visibleCount = 0;

    productItems.forEach((item) => {
      const nameEl = item.querySelector(".product-name");
      const descEl = item.querySelector(".product-desc");
      const name = nameEl ? nameEl.textContent.toLowerCase() : "";
      const desc = descEl ? descEl.textContent.toLowerCase() : "";
      const category = item.getAttribute("data-category");

      const matchesSearch = name.includes(query) || desc.includes(query);
      const matchesCategory = activeCategory === "all" || category === activeCategory;

      if (matchesSearch && matchesCategory) {
        item.style.display = "";
        visibleCount++;
      } else {
        item.style.display = "none";
      }
    });

    updateProductCount(visibleCount, productItems.length);

    if (noProductsMsg) {
      if (visibleCount === 0) {
        noProductsMsg.classList.remove("d-none");
        productGrid.classList.add("d-none");
      } else {
        noProductsMsg.classList.add("d-none");
        productGrid.classList.remove("d-none");
      }
    }
  }

  function initStorefrontControls() {
    productItems = Array.from(productGrid.querySelectorAll(".product-item")).map(
      (item, index) => {
        item.dataset.defaultIndex = String(index);
        return item;
      }
    );

    addPremiumBadges();
    filterAndSearchProducts();

    if (isInitialized) return;
    isInitialized = true;

    if (searchInput) {
      searchInput.addEventListener("input", filterAndSearchProducts);
    }

    radioButtons.forEach((radio) => {
      radio.addEventListener("change", filterAndSearchProducts);
    });

    if (sortPriceBtn) {
      sortPriceBtn.addEventListener("click", () => {
        sortState = (sortState + 1) % 3;

        let btnText = "Sort by Price: Default";
        if (sortState === 1) btnText = "Sort by Price: Low to High";
        if (sortState === 2) btnText = "Sort by Price: High to Low";
        sortPriceBtn.innerHTML = `<i class="fa-solid fa-arrow-down-wide-short me-1"></i> ${btnText}`;

        applySortOrder();
        filterAndSearchProducts();
      });
    }
  }

  document.addEventListener("productsRendered", initStorefrontControls);

  // Fallback if .product-item cards were already rendered before this script ran
  if (productGrid.querySelector(".product-item")) {
    initStorefrontControls();
  }
});
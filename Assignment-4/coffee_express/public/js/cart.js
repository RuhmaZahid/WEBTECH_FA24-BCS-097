const CART_KEY = "beanco_cart";
const DEFAULT_GRIND = "Whole Bean";

function normalizeGrind(grind) {
  const cleaned = String(grind || "").trim();
  if (!cleaned || cleaned.toLowerCase().startsWith("whole bean")) {
    return DEFAULT_GRIND;
  }
  return cleaned;
}

// In-memory cart synced with localStorage across pages and tabs
let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function syncCartFromStorage() {
  cart = loadCart();
  updateCartBadge();
  if (typeof renderCartPage === "function" && document.getElementById("cartItemsContainer")) {
    renderCartPage();
  }
}

function getTotalItems() {
  return cart.reduce((total, item) => total + Number(item.qty || 0), 0);
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge") || document.querySelector(".cart-badge");
  if (badge) {
    badge.textContent = getTotalItems();
  }
}
function addItemToCart(product, quantityToAdd = 1) {
  const qty = Math.max(1, Number(quantityToAdd) || 1);
  if (!product || !product.id) return;

  cart = loadCart();

  const productId = Number(product.id);
  const grind = normalizeGrind(product.grind);

  const existingItem = cart.find(
    (item) => Number(item.id) === productId && normalizeGrind(item.grind) === grind
  );

  if (existingItem) {
    cart = cart.map((item) =>
      Number(item.id) === productId && normalizeGrind(item.grind) === grind
        ? { ...item, grind, qty: Number(item.qty || 0) + qty }
        : item
    );
  } else {
    cart = [
      ...cart,
      {
        id: productId,
        name: product.name,
        price: Number(product.price),
        image: product.image || "",
        roast: product.roast || "",
        grind,
        qty,
      },
    ];
  }

  saveCart();
  updateCartBadge();
}

// Sync when another tab/page updates localStorage
window.addEventListener("storage", (event) => {
  if (event.key === CART_KEY) {
    syncCartFromStorage();
  }
});

// Sync when returning via browser Back/Forward cache or switching tabs
window.addEventListener("pageshow", () => {
  syncCartFromStorage();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    syncCartFromStorage();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  syncCartFromStorage();

    document.addEventListener("click", (e) => {
    const addBtn = e.target.closest(".btn-add");
    if (!addBtn) return;

    const productId = Number(addBtn.dataset.id);
    const mongoId = addBtn.dataset.mongoId || "";
    const productsList = window.loadedProducts || [];
    const matchedProduct = productsList.find(
      (p) =>
        (Number.isFinite(productId) && productId > 0 && Number(p.id ?? p.legacyId) === productId) ||
        (mongoId && String(p._id || p.mongoId) === mongoId)
    );

    const isCardButton = Boolean(addBtn.closest(".product-card"));
    const qtyInput = !isCardButton ? document.getElementById("qtyInput") : null;
    const grindSelect = !isCardButton ? document.getElementById("grindSelect") : null;

    let productToAdd = null;

    const selectedGrind = normalizeGrind(grindSelect ? grindSelect.value : DEFAULT_GRIND);

    if (matchedProduct) {
      productToAdd = {
        ...matchedProduct,
        id: Number.isFinite(productId) && productId > 0 ? productId : matchedProduct._id || mongoId,
        grind: selectedGrind,
      };
    } else if (addBtn.dataset.name) {
      productToAdd = {
        id: Number.isFinite(productId) && productId > 0 ? productId : mongoId,
        name: addBtn.dataset.name,
        price: Number(addBtn.dataset.price),
        image: addBtn.dataset.image || "",
        roast: addBtn.dataset.roast || "",
        grind: selectedGrind,
      };
    }

    if (!productToAdd) return;

    const qty = isCardButton ? 1 : qtyInput ? Number(qtyInput.value) : 1;

    addItemToCart(productToAdd, qty);

    if (qtyInput) {
      qtyInput.value = "1";
    }

    const originalHTML = addBtn.innerHTML;
    addBtn.textContent = "Added!";
    addBtn.disabled = true;
    setTimeout(() => {
      addBtn.innerHTML = originalHTML;
      addBtn.disabled = false;
    }, 600);
  });
});
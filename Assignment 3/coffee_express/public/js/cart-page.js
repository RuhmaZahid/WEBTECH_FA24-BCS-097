
function getItemKey(item) {
  return `${Number(item.id)}::${normalizeGrind(item.grind)}`;
}

function updateItemQuantity(itemKey, newQty) {
  const parsedQty = Number(newQty);

  if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
    removeCartItem(itemKey);
    return;
  }

  // Use map() to return a new array with the updated quantity
  cart = cart.map((item) =>
    getItemKey(item) === itemKey
      ? { ...item, qty: Math.floor(parsedQty) }
      : item
  );

  saveCart();
  updateCartBadge();
  renderCartPage();
}

function removeCartItem(itemKey) {
  // Use filter() to exclude the removed item
  cart = cart.filter((item) => getItemKey(item) !== itemKey);

  saveCart();
  updateCartBadge();
  renderCartPage();
}

function calculateRunningTotal(items) {
  // Use reduce() to compute the running total across all items
  return items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  );
}

function calculateTotalQuantity(items) {
  // Use reduce() to sum quantities
  return items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
}

function renderCartPage() {
  const itemsContainer = document.getElementById("cartItemsContainer");
  const emptyCartMsg = document.getElementById("emptyCartMsg");
  const cartContent = document.getElementById("cartContent");
  const summaryItemCount = document.getElementById("summaryItemCount");
  const cartTotalEl = document.getElementById("cartTotal");

  if (!itemsContainer || !emptyCartMsg || !cartContent) return;

  updateCartBadge();

  if (!Array.isArray(cart) || cart.length === 0) {
    emptyCartMsg.classList.remove("d-none");
    cartContent.classList.add("d-none");
    itemsContainer.innerHTML = "";
    if (summaryItemCount) summaryItemCount.textContent = "0";
    if (cartTotalEl) cartTotalEl.textContent = "Rs0.00";
    return;
  }

  emptyCartMsg.classList.add("d-none");
  cartContent.classList.remove("d-none");

  // Use map() to transform cart items into HTML markup strings
  const rowsHtml = cart
    .map((item) => {
      const key = getItemKey(item);
      const unitPrice = Number(item.price || 0);
      const qty = Number(item.qty || 1);
      const lineSubtotal = unitPrice * qty;
      const grindLabel = normalizeGrind(item.grind);

      return `
        <div class="card border-0 shadow-sm p-3 bg-white rounded-3 cart-item-row" data-key="${key}">
          <div class="row align-items-center g-3">
            <div class="col-4 col-sm-2">
              <img
                src="${item.image || ""}"
                alt="${item.name}"
                class="img-fluid rounded"
                style="aspect-ratio: 4 / 3; object-fit: cover; width: 100%;"
              />
            </div>

            <div class="col-8 col-sm-4">
              <h5 class="mb-1 fw-semibold">${item.name}</h5>
              <div class="d-flex flex-wrap gap-1 mb-1">
                ${item.roast ? `<span class="badge text-bg-light border">${item.roast}</span>` : ""}
                <span class="badge rounded-pill text-bg-secondary grind-badge">Grind: ${grindLabel}</span>
              </div>
              <div class="small fw-medium mt-1">Rs${unitPrice.toFixed(2)} each</div>
            </div>

            <div class="col-6 col-sm-3">
              <label class="form-label small text-muted mb-1">Quantity</label>
              <div class="input-group input-group-sm">
                <button
                  type="button"
                  class="btn btn-outline-secondary qty-dec"
                  data-key="${key}"
                  aria-label="Decrease quantity"
                >−</button>
                <input
                  type="number"
                  min="1"
                  class="form-control text-center qty-input"
                  data-key="${key}"
                  value="${qty}"
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary qty-inc"
                  data-key="${key}"
                  aria-label="Increase quantity"
                >+</button>
              </div>
            </div>

            <div class="col-6 col-sm-3 text-end">
              <div class="fw-bold mb-2">Rs${lineSubtotal.toFixed(2)}</div>
              <button
                type="button"
                class="btn btn-sm btn-outline-danger remove-item-btn"
                data-key="${key}"
              >
                <i class="fa-solid fa-trash me-1"></i>Remove
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  itemsContainer.innerHTML = rowsHtml;

  const totalQty = calculateTotalQuantity(cart);
  const runningTotal = calculateRunningTotal(cart);

  if (summaryItemCount) {
    summaryItemCount.textContent = String(totalQty);
  }
  if (cartTotalEl) {
    cartTotalEl.textContent = `Rs${runningTotal.toFixed(2)}`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("cartItemsContainer")) return;

  renderCartPage();

  const itemsContainer = document.getElementById("cartItemsContainer");

  itemsContainer.addEventListener("click", (e) => {
    const decBtn = e.target.closest(".qty-dec");
    if (decBtn) {
      const key = decBtn.dataset.key;
      const target = cart.find((item) => getItemKey(item) === key);
      if (target) updateItemQuantity(key, Number(target.qty) - 1);
      return;
    }

    const incBtn = e.target.closest(".qty-inc");
    if (incBtn) {
      const key = incBtn.dataset.key;
      const target = cart.find((item) => getItemKey(item) === key);
      if (target) updateItemQuantity(key, Number(target.qty) + 1);
      return;
    }

    const removeBtn = e.target.closest(".remove-item-btn");
    if (removeBtn) {
      removeCartItem(removeBtn.dataset.key);
    }
  });

  itemsContainer.addEventListener("change", (e) => {
    const qtyInput = e.target.closest(".qty-input");
    if (!qtyInput) return;
    updateItemQuantity(qtyInput.dataset.key, qtyInput.value);
  });

  const checkoutBtn = document.getElementById("proceedCheckoutBtn");
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    window.location.href = "/html/checkout.html";
  });
}
});
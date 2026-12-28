const CHECKOUT_PATTERNS = {
  fullName: /^[A-Za-z][A-Za-z\s.'-]{1,79}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^(?:\+92|0)?3\d{2}[-\s]?\d{7}$|^\+?[1-9]\d{7,14}$/,
  streetAddress: /^(?=.*[A-Za-z])[A-Za-z0-9\s#.,/-]{5,120}$/,
  city: /^[A-Za-z][A-Za-z\s-]{1,49}$/,
  postalCode: /^[A-Za-z0-9\s-]{3,10}$/,
};

function validateField(inputEl) {
  const pattern = CHECKOUT_PATTERNS[inputEl.id];
  if (!pattern) return true;

  const value = inputEl.value.trim();
  const isValid = pattern.test(value);

  inputEl.classList.toggle("is-invalid", !isValid);
  inputEl.classList.toggle("is-valid", isValid);

  return isValid;
}

function setCheckoutStatus(message, type = "info") {
  const statusEl = document.getElementById("order-status");
  if (!statusEl) return;

  if (!message) {
    statusEl.className = "alert d-none mb-3";
    statusEl.textContent = "";
    return;
  }

  statusEl.className = `alert alert-${type} mb-3`;
  statusEl.textContent = message;
}

function renderCheckoutSummary() {
  const itemsListEl = document.getElementById("checkoutItemsList");
  const countEl = document.getElementById("checkoutItemCount");
  const totalEl = document.getElementById("checkoutTotalAmount");
  const emptyAlert = document.getElementById("emptyCheckoutAlert");
  const checkoutGrid = document.getElementById("checkoutGrid");
  const submitBtn = document.getElementById("placeOrderBtn");

  const currentCart = typeof loadCart === "function" ? loadCart() : [];
  if (typeof updateCartBadge === "function") updateCartBadge();

  if (!itemsListEl || !countEl || !totalEl) return;

  if (!Array.isArray(currentCart) || currentCart.length === 0) {
    itemsListEl.innerHTML = "";
    countEl.textContent = "0";
    totalEl.textContent = "Rs0.00";
    if (emptyAlert) emptyAlert.classList.remove("d-none");
    if (submitBtn) submitBtn.disabled = true;
    return;
  }

  if (emptyAlert) emptyAlert.classList.add("d-none");
  if (submitBtn) submitBtn.disabled = false;
  if (checkoutGrid) checkoutGrid.classList.remove("d-none");

  itemsListEl.innerHTML = currentCart
    .map((item) => {
      const qty = Number(item.qty || 1);
      const lineTotal = Number(item.price || 0) * qty;
      const grind =
        typeof normalizeGrind === "function"
          ? normalizeGrind(item.grind)
          : item.grind || "Whole Bean";

      return `
        <div class="d-flex justify-content-between align-items-start border-bottom pb-2">
          <div>
            <div class="fw-semibold small">${item.name} × ${qty}</div>
            <div class="text-muted" style="font-size: 0.8rem;">Grind: ${grind}</div>
          </div>
          <div class="fw-medium small">Rs${lineTotal.toFixed(2)}</div>
        </div>
      `;
    })
    .join("");

  const totalQty = currentCart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const totalPrice = currentCart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  );

  countEl.textContent = String(totalQty);
  totalEl.textContent = `Rs${totalPrice.toFixed(2)}`;
}

async function refreshOrdersSection() {
  const ordersSection = document.getElementById("ordersSection");
  const ordersList = document.getElementById("my-orders");
  if (!ordersSection || !ordersList) return;

  const token = window.BeanCoAuth?.getToken();
  if (!token) {
    ordersList.innerHTML = `<p class="text-muted small mb-0">Sign in on the home page to view your order history.</p>`;
    return;
  }

  if (window.BeanCoOrders?.loadMyOrders) {
    await window.BeanCoOrders.loadMyOrders("#my-orders");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("checkoutForm");
  renderCheckoutSummary();
  await refreshOrdersSection();

  if (!form) return;

  const fields = Array.from(form.querySelectorAll("input"));

  fields.forEach((field) => {
    field.addEventListener("input", () => validateField(field));
    field.addEventListener("blur", () => validateField(field));
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setCheckoutStatus("");

    const currentCart = typeof loadCart === "function" ? loadCart() : [];
    if (!Array.isArray(currentCart) || currentCart.length === 0) {
      renderCheckoutSummary();
      return;
    }

    if (!window.BeanCoAuth?.getToken()) {
      setCheckoutStatus("Please sign in on the home page before placing an order.", "warning");
      return;
    }

    const allValid = fields.map((field) => validateField(field)).every(Boolean);
    if (!allValid) {
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const submitBtn = document.getElementById("placeOrderBtn");
    const deliveryDetails = {
      fullName: document.getElementById("fullName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      streetAddress: document.getElementById("streetAddress").value.trim(),
      city: document.getElementById("city").value.trim(),
      postalCode: document.getElementById("postalCode").value.trim()
    };
    const customerName = deliveryDetails.fullName;

    if (submitBtn) submitBtn.disabled = true;
    setCheckoutStatus("Placing your order...", "info");

    const order = await window.BeanCoOrders?.submitOrder("#order-status", deliveryDetails);

    if (!order) {
      if (submitBtn) submitBtn.disabled = false;
      if (!window.BeanCoAuth?.getToken()) {
        setCheckoutStatus("Your session expired. Please sign in again.", "warning");
      }
      return;
    }

    if (typeof cart !== "undefined") {
      cart = [];
    }
    if (typeof saveCart === "function") {
      saveCart();
    }
    renderCheckoutSummary();
    setCheckoutStatus("");

    const checkoutGrid = document.getElementById("checkoutGrid");
    const emptyAlert = document.getElementById("emptyCheckoutAlert");
    const successBox = document.getElementById("orderSuccessBox");
    const confirmationText = document.getElementById("orderConfirmationText");

    if (checkoutGrid) checkoutGrid.classList.add("d-none");
    if (emptyAlert) emptyAlert.classList.add("d-none");
    if (confirmationText) {
      confirmationText.textContent = `Thank you, ${customerName}! Order #${order._id} totaling Rs${Number(order.totalAmount).toFixed(2)} is ${order.status}.`;
    }
    if (successBox) successBox.classList.remove("d-none");

    await refreshOrdersSection();
  });
});

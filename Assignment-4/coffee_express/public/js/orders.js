const ORDERS_CART_STORAGE_KEY = "beanco_cart";

function readCartItems() {
  if (typeof window.loadCart === "function") {
    return window.loadCart();
  }
  try {
    const raw = localStorage.getItem(ORDERS_CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCartItems(items) {
  const nextCart = Array.isArray(items) ? items : [];
  if (typeof window.saveCart === "function" && Array.isArray(window.cart)) {
    window.cart = nextCart;
    window.saveCart();
    if (typeof window.updateCartBadge === "function") {
      window.updateCartBadge();
    }
    return;
  }
  localStorage.setItem(ORDERS_CART_STORAGE_KEY, JSON.stringify(nextCart));
}

function normalizeOrderItems(cartItems) {
  return (Array.isArray(cartItems) ? cartItems : [])
    .map((item) => ({
      productId: String(item.productId || item._id || item.id || "").trim(),
      quantity: Math.max(1, Math.floor(Number(item.qty ?? item.quantity) || 1)),
    }))
    .filter((item) => item.productId.length > 0);
}

async function submitOrder(statusElSelector = "#order-status", deliveryDetails = {}) {
  const statusEl = document.querySelector(statusElSelector);
  const currentCart = readCartItems();

  if (!window.BeanCoAuth?.getToken()) {
    if (statusEl) {
      statusEl.textContent = "Please log in before placing an order.";
    }
    return null;
  }

  const normalizedItems = normalizeOrderItems(currentCart);
  if (!normalizedItems.length) {
    if (statusEl) {
      statusEl.textContent = "Your cart is empty.";
    }
    return null;
  }

  try {
    const { order } = await window.BeanCoAuth.authFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({ items: normalizedItems, deliveryDetails }),
    });

    writeCartItems([]);

    if (statusEl) {
      statusEl.textContent = `Order confirmed (#${order._id}) — Total: Rs${Number(order.totalAmount).toFixed(2)}`;
    }

    await loadMyOrders();
    return order;
  } catch (err) {
    if (err.status === 401) {
      window.BeanCoAuth.clearAuthSession();
    }
    if (statusEl) {
      statusEl.textContent = `Checkout failed: ${err.message}`;
    }
    return null;
  }
}

async function loadMyOrders(listSelector = "#my-orders") {
  const listEl = document.querySelector(listSelector);
  if (!listEl || !window.BeanCoAuth?.getToken()) return;

  try {
    const { orders } = await window.BeanCoAuth.authFetch("/api/orders/mine");
    if (!Array.isArray(orders) || !orders.length) {
      listEl.innerHTML = `<p class="text-muted small mb-0">No orders yet.</p>`;
      return;
    }

    listEl.innerHTML = orders
      .map(
        (o) => `
          <div class="order-card border rounded-3 p-3 bg-white mb-2">
            <strong>Order #${o._id}</strong> — ${o.status} — Rs${Number(o.totalAmount).toFixed(2)}
          </div>
        `
      )
      .join("");
  } catch (err) {
    if (err.status === 401) {
      window.BeanCoAuth.clearAuthSession();
    }
    listEl.innerHTML = `<p class="text-danger small mb-0">Could not load orders: ${err.message}</p>`;
  }
}

window.BeanCoOrders = {
  getCart: readCartItems,
  saveCart: writeCartItems,
  normalizeOrderItems,
  submitOrder,
  loadMyOrders,
};

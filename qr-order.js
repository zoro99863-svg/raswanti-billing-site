"use strict";

function qrCreateRequestId() {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

const qrOrderState = {
  table: null,
  token: "",
  taxRate: 0,
  products: [],
  cart: new Map(),
  requestId: qrCreateRequestId(),
  submitting: false,
};

const qrMoney = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const qrEscapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

function qrRoundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function qrGetAmounts() {
  const subtotal = qrRoundMoney([...qrOrderState.cart.values()]
    .reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0));
  const tax = qrRoundMoney(subtotal * qrOrderState.taxRate / 100);
  return { subtotal, tax, total: qrRoundMoney(subtotal + tax) };
}

function qrRenderMenu(focusProductId = "") {
  const category = document.querySelector("#qrCategoryFilter").value;
  const root = document.querySelector("#qrMenuGrid");
  const items = qrOrderState.products.filter((product) => !category || product.category === category);
  root.innerHTML = items.map((product) => {
    const entry = qrOrderState.cart.get(product.id);
    const action = entry
      ? `<div class="qr-menu-quantity" aria-label="Quantity of ${qrEscapeHtml(product.name)}">
          <button type="button" data-qr-menu-change="${qrEscapeHtml(product.id)}" data-qr-delta="-1" aria-label="Remove one ${qrEscapeHtml(product.name)}">−</button>
          <strong aria-live="polite">${entry.quantity}</strong>
          <button type="button" data-qr-menu-change="${qrEscapeHtml(product.id)}" data-qr-delta="1" aria-label="Add one ${qrEscapeHtml(product.name)}"${entry.quantity >= 50 ? " disabled" : ""}>+</button>
        </div>`
      : `<button class="qr-menu-add" type="button" data-qr-add="${qrEscapeHtml(product.id)}"><span aria-hidden="true">+</span> Add</button>`;
    return `
    <article class="qr-menu-item">
      <div class="qr-menu-item-copy">
        <span class="qr-menu-category">${qrEscapeHtml(product.category || "Menu")}</span>
        <h3>${qrEscapeHtml(product.name)}</h3>
        <strong>${qrMoney.format(product.price)}</strong>
      </div>
      ${action}
    </article>`;
  }).join("") || `<p class="muted">No items are available in this category.</p>`;
  if (focusProductId) {
    const buttons = [...root.querySelectorAll("button")];
    const focusTarget = buttons.find((button) =>
      !button.disabled && (
        button.dataset.qrAdd === focusProductId ||
        button.dataset.qrMenuChange === focusProductId && button.dataset.qrDelta === "1"
      )) || buttons.find((button) => button.dataset.qrMenuChange === focusProductId);
    focusTarget?.focus({ preventScroll: true });
  }
}

function qrRenderCart() {
  const root = document.querySelector("#qrCartItems");
  const entries = [...qrOrderState.cart.values()];
  root.innerHTML = entries.length ? entries.map(({ product, quantity }) => `
    <div class="qr-cart-line">
      <span>${qrEscapeHtml(product.name)} × ${quantity}</span>
      <span>${qrMoney.format(product.price * quantity)}</span>
      <div class="qr-quantity">
        <button type="button" data-qr-change="${qrEscapeHtml(product.id)}" data-qr-delta="-1" aria-label="Remove one ${qrEscapeHtml(product.name)}">−</button>
        <strong>${quantity}</strong>
        <button type="button" data-qr-change="${qrEscapeHtml(product.id)}" data-qr-delta="1" aria-label="Add one ${qrEscapeHtml(product.name)}"${quantity >= 50 ? " disabled" : ""}>+</button>
      </div>
    </div>`).join("") : `<p class="muted">Your cart is empty.</p>`;
  const amounts = qrGetAmounts();
  const itemCount = entries.reduce((total, entry) => total + entry.quantity, 0);
  const itemPreview = entries.slice(0, 2)
    .map(({ product, quantity }) => `${product.name} × ${quantity}`)
    .join(", ");
  document.querySelector("#qrSubtotal").textContent = qrMoney.format(amounts.subtotal);
  document.querySelector("#qrTax").textContent = qrMoney.format(amounts.tax);
  document.querySelector("#qrTotal").textContent = qrMoney.format(amounts.total);
  document.querySelector("#qrPeekCount").textContent = itemCount
    ? `${itemCount} item${itemCount === 1 ? "" : "s"} in your order`
    : "Your order is empty";
  document.querySelector("#qrPeekHint").textContent = entries.length
    ? `${itemPreview}${entries.length > 2 ? ` +${entries.length - 2} more` : ""} · Pay at the counter`
    : "Choose something from the menu to get started.";
  document.querySelector("#qrPeekTotal").textContent = qrMoney.format(amounts.total);
  document.querySelector("#qrViewOrderButton").textContent = entries.length ? "Review order" : "Browse menu";
  document.querySelector("#qrSubmitButton").disabled = !entries.length || qrOrderState.submitting;
}

function qrChangeQuantity(productId, delta) {
  const entry = qrOrderState.cart.get(productId);
  const quantity = (entry ? entry.quantity : 0) + delta;
  if (quantity <= 0) qrOrderState.cart.delete(productId);
  else if (quantity <= 50 && entry) qrOrderState.cart.set(productId, { ...entry, quantity });
  else if (quantity === 1) {
    const product = qrOrderState.products.find((item) => item.id === productId);
    if (product) qrOrderState.cart.set(productId, { product, quantity });
  }
  qrRenderMenu(productId);
  qrRenderCart();
}

function qrShowMessage(message, isError = false) {
  const element = document.querySelector("#qrOrderMessage");
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

async function qrLoadMenu() {
  const params = new URLSearchParams(window.location.search);
  qrOrderState.token = params.get("token") || "";
  if (!/^[a-zA-Z0-9-]{20,64}$/.test(qrOrderState.token)) {
    throw new Error("This table QR code is not valid. Please ask staff for help.");
  }
  const response = await fetch(`/api/qr/menu?token=${encodeURIComponent(qrOrderState.token)}`, { cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The menu could not be loaded.");
  qrOrderState.table = result.table;
  qrOrderState.products = result.products;
  qrOrderState.taxRate = Number(result.taxRate) || 0;
  document.querySelector("#qrTableLabel").textContent = `Table ${qrOrderState.table}`;
  const categories = [...new Set(qrOrderState.products.map((product) => product.category || "Menu"))].sort();
  document.querySelector("#qrCategoryFilter").innerHTML = `<option value="">All items</option>${categories.map((value) => `<option value="${qrEscapeHtml(value)}">${qrEscapeHtml(value)}</option>`).join("")}`;
  document.querySelector("#qrCategoryFilter").disabled = false;
  qrRenderMenu();
  qrRenderCart();
  qrShowMessage("Menu ready. Your order will be sent to staff for confirmation.");
}

async function qrSubmitOrder(event) {
  event.preventDefault();
  if (!qrOrderState.cart.size || qrOrderState.submitting) return;
  qrOrderState.submitting = true;
  qrRenderCart();
  try {
    const response = await fetch("/api/qr/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: qrOrderState.token,
        requestId: qrOrderState.requestId,
        customer: document.querySelector("#qrCustomerName").value.trim(),
        note: document.querySelector("#qrOrderNote").value.trim(),
        items: [...qrOrderState.cart.values()].map(({ product, quantity }) => ({ id: product.id, quantity })),
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The order could not be sent.");
    qrOrderState.cart.clear();
    qrRenderCart();
    document.querySelector("#qrOrderForm").hidden = true;
    document.querySelector("#qrMenuSection")?.setAttribute("hidden", "");
    document.querySelector("#qrCartPeek").hidden = true;
    qrShowMessage(`Order #${result.order.number} sent for Table ${result.order.table} · ${qrMoney.format(result.order.total)}. Please wait for staff to confirm; pay at the counter.`);
  } catch (error) {
    qrShowMessage(error && error.message ? error.message : "Could not send your order. Please try again.", true);
  } finally {
    qrOrderState.submitting = false;
    qrRenderCart();
  }
}

document.querySelector("#qrCategoryFilter").addEventListener("change", qrRenderMenu);
document.querySelector("#qrMenuGrid").addEventListener("click", (event) => {
  const changeButton = event.target.closest("[data-qr-menu-change]");
  if (changeButton) {
    qrChangeQuantity(changeButton.dataset.qrMenuChange, Number(changeButton.dataset.qrDelta));
    return;
  }
  const button = event.target.closest("[data-qr-add]");
  if (!button) return;
  const product = qrOrderState.products.find((entry) => entry.id === button.dataset.qrAdd);
  if (!product) return;
  qrChangeQuantity(product.id, 1);
});
document.querySelector("#qrCartItems").addEventListener("click", (event) => {
  const button = event.target.closest("[data-qr-change]");
  if (!button) return;
  qrChangeQuantity(button.dataset.qrChange, Number(button.dataset.qrDelta));
});
document.querySelector("#qrViewOrderButton").addEventListener("click", () => {
  const target = qrOrderState.cart.size
    ? document.querySelector("#qrCartCard")
    : document.querySelector("#qrMenuSection");
  target.scrollIntoView({ behavior: "auto", block: "start" });
  target.querySelector("h2").focus({ preventScroll: true });
});
document.querySelector("#qrOrderForm").addEventListener("submit", (event) => void qrSubmitOrder(event));

void qrLoadMenu().catch((error) => {
  console.error("Could not load the QR ordering menu.", error);
  qrShowMessage(error && error.message ? error.message : "The menu could not be loaded.", true);
});

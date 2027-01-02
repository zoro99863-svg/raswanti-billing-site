"use strict";

const crypto = require("node:crypto");

const SUPABASE_URL = "https://fjwgwukajcdegtrryoyx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_j6BEt2_LzrKCJl7L4w0m4w_w86xs61Y";
const APP_STATE_TABLE = "raswanti_app_state";
const QR_TABLES_KEY = "raswanti.qrTables.v1";
const QR_ORDER_PREFIX = "raswanti.qrOrder.";
const MAX_BODY_BYTES = 64 * 1024;

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(response, status, value) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
  response.end(JSON.stringify(value));
}

function withApi(handler) {
  return async (request, response) => {
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    if (request.method === "OPTIONS") {
      response.statusCode = 204;
      response.end();
      return;
    }

    try {
      await handler(request, response);
    } catch (error) {
      const status = Number.isInteger(error && error.status) ? error.status : 500;
      if (status >= 500) console.error("QR API request failed.", error);
      sendJson(response, status, {
        error: status >= 500 ? "QR ordering is temporarily unavailable." : error.message,
      });
    }
  };
}

function requireMethod(request, method) {
  if (request.method !== method) throw new ApiError(405, "Method not allowed.");
}

async function readJson(request) {
  let value = request.body;
  if (value === undefined) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) throw new ApiError(413, "Request body is too large.");
      chunks.push(chunk);
    }
    value = Buffer.concat(chunks).toString("utf8");
  }
  const serialized = Buffer.isBuffer(value) ? value.toString("utf8") : typeof value === "string" ? value : JSON.stringify(value);
  if (Buffer.byteLength(serialized || "") > MAX_BODY_BYTES) throw new ApiError(413, "Request body is too large.");
  try {
    const parsed = typeof value === "string" || Buffer.isBuffer(value) ? JSON.parse(serialized) : value;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Expected an object.");
    return parsed;
  } catch {
    throw new ApiError(400, "Request must contain a JSON object.");
  }
}

async function supabaseRequest(table, options = {}) {
  const url = new URL(`/rest/v1/${table}`, SUPABASE_URL);
  for (const [key, value] of Object.entries(options.query || {})) url.searchParams.set(key, value);
  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
  };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.prefer) headers.Prefer = options.prefer;
  const response = await fetch(url, {
    method: options.method || "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  let result = null;
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error("Supabase returned invalid JSON.");
    }
  }
  if (!response.ok) {
    console.error("QR API Supabase request failed.", response.status, result);
    throw new ApiError(502, "The QR ordering database request failed.");
  }
  return result;
}

async function getStateRows(query) {
  return supabaseRequest(APP_STATE_TABLE, { query: { select: "key,value,updated_at", ...query } });
}

async function getStateValue(key) {
  const rows = await getStateRows({ key: `eq.${key}`, limit: "1" });
  return rows.length ? rows[0].value : null;
}

async function saveStateValue(key, value, prefer = "resolution=merge-duplicates,return=representation") {
  const rows = await supabaseRequest(APP_STATE_TABLE, {
    method: "POST",
    query: { on_conflict: "key" },
    prefer,
    body: [{ key, value, updated_at: new Date().toISOString() }],
  });
  return Array.isArray(rows) ? rows[0] : null;
}

function validateTables(value) {
  if (!value || !Array.isArray(value.tables) || value.tables.length < 1 || value.tables.length > 100) {
    throw new ApiError(400, "Provide between 1 and 100 tables.");
  }
  const numbers = new Set();
  const tokens = new Set();
  return value.tables.map((entry) => {
    const number = Number(entry && entry.number);
    const token = String(entry && entry.token || "");
    if (!Number.isSafeInteger(number) || number < 1 || number > 10000 ||
        !/^[a-zA-Z0-9-]{20,64}$/.test(token) || numbers.has(number) || tokens.has(token)) {
      throw new ApiError(400, "A table number or QR token is invalid or duplicated.");
    }
    numbers.add(number);
    tokens.add(token);
    return { number, token };
  }).sort((left, right) => left.number - right.number);
}

async function configureTables(value) {
  const requestedTables = validateTables(value);
  const existing = await getStateValue(QR_TABLES_KEY);
  const existingByNumber = new Map(
    existing && Array.isArray(existing.tables)
      ? existing.tables.map((table) => [Number(table.number), table])
      : [],
  );
  const tables = requestedTables.map((table) => {
    const saved = existingByNumber.get(table.number);
    return saved && /^[a-zA-Z0-9-]{20,64}$/.test(saved.token) ? { number: table.number, token: saved.token } : table;
  });
  await saveStateValue(QR_TABLES_KEY, { tables });
  return { configured: true, tables };
}

async function getCatalog() {
  const [products, taxRate] = await Promise.all([
    getStateValue("raswanti.products.v1"),
    getStateValue("raswanti.taxRate.v1"),
  ]);
  if (!Array.isArray(products) || !products.length) {
    throw new ApiError(503, "The staff app must sync its menu before QR ordering can start.");
  }
  const normalizedProducts = products.map((product) => {
    const id = String(product && product.id || "");
    const name = String(product && product.name || "").trim();
    const price = Number(product && product.price);
    if (!id || id.length > 100 || !name || name.length > 120 || !Number.isFinite(price) || price < 0 || price > 1000000) {
      throw new ApiError(503, "The saved menu contains an invalid item.");
    }
    return { id, name, category: String(product.category || "Menu").slice(0, 80), price: roundMoney(price) };
  });
  const rate = Number(taxRate);
  if (!Number.isFinite(rate) || rate < 0 || rate > 28) {
    throw new ApiError(503, "The saved GST rate is invalid.");
  }
  return { products: normalizedProducts, taxRate: rate };
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

async function loadTable(token) {
  if (!/^[a-zA-Z0-9-]{20,64}$/.test(token)) return null;
  const config = await getStateValue(QR_TABLES_KEY);
  const tables = config && Array.isArray(config.tables) ? config.tables : [];
  return tables.find((table) => table.token === token) || null;
}

async function getMenu(token) {
  const table = await loadTable(token);
  if (!table) throw new ApiError(404, "This table QR code is invalid or no longer active.");
  const catalog = await getCatalog();
  return { table: table.number, ...catalog };
}

async function createOrder(value) {
  const token = String(value && value.token || "");
  const table = await loadTable(token);
  if (!table) throw new ApiError(404, "This table QR code is invalid or no longer active.");
  const requestId = String(value && value.requestId || "");
  if (!/^[a-zA-Z0-9-]{20,64}$/.test(requestId)) {
    throw new ApiError(400, "Order submission is missing its request identifier.");
  }
  const key = `${QR_ORDER_PREFIX}${table.number}.${requestId}`;
  const existing = await getStateValue(key);
  if (existing) return { order: existing, duplicate: true };

  if (!Array.isArray(value.items) || value.items.length < 1 || value.items.length > 50) {
    throw new ApiError(400, "Choose between 1 and 50 menu items.");
  }
  const catalog = await getCatalog();
  const productById = new Map(catalog.products.map((product) => [product.id, product]));
  const items = [];
  const selectedIds = new Set();
  for (const requested of value.items) {
    const product = productById.get(String(requested && requested.id || ""));
    const quantity = Number(requested && requested.quantity);
    if (!product || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 50 || selectedIds.has(product.id)) {
      throw new ApiError(400, "An item or quantity is invalid. Refresh the menu and try again.");
    }
    selectedIds.add(product.id);
    items.push({ id: product.id, name: product.name, price: product.price, quantity });
  }
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const tax = roundMoney(subtotal * catalog.taxRate / 100);
  const id = crypto.randomUUID();
  const order = {
    id,
    number: crypto.randomInt(100000, 1000000),
    createdAt: new Date().toISOString(),
    status: "new",
    mode: "dine-in",
    modeLabel: "Dine-in",
    table: table.number,
    customer: String(value.customer || "").trim().slice(0, 80),
    note: String(value.note || "").trim().slice(0, 300),
    items,
    subtotal,
    taxRate: catalog.taxRate,
    tax,
    total: roundMoney(subtotal + tax),
  };
  const inserted = await saveStateValue(key, order, "resolution=ignore-duplicates,return=representation");
  if (inserted) return { order: inserted.value || order, duplicate: false };
  const duplicate = await getStateValue(key);
  if (duplicate) return { order: duplicate, duplicate: true };
  throw new Error("The QR order could not be saved.");
}

async function getPendingOrders() {
  const rows = await getStateRows({
    key: `like.${QR_ORDER_PREFIX}%`,
    "value->>status": "eq.new",
    order: "updated_at.desc",
    limit: "500",
  });
  return { orders: rows.map((row) => row.value).filter((order) => order && order.status === "new") };
}

async function updateOrderStatus(orderId, status) {
  if (!/^[a-f0-9-]{20,64}$/i.test(orderId)) throw new ApiError(400, "QR order ID is invalid.");
  if (!["accepted", "rejected"].includes(status)) {
    throw new ApiError(400, "Choose accept or reject for this order.");
  }
  const rows = await getStateRows({
    key: `like.${QR_ORDER_PREFIX}%`,
    "value->>id": `eq.${orderId}`,
    limit: "1",
  });
  const row = rows[0];
  if (!row || !row.value) throw new ApiError(404, "QR order not found.");
  if (row.value.status !== "new") throw new ApiError(409, "This QR order has already been handled.");
  const order = { ...row.value, status, updatedAt: new Date().toISOString() };
  const updated = await supabaseRequest(APP_STATE_TABLE, {
    method: "PATCH",
    query: { key: `eq.${row.key}`, "value->>status": "eq.new", select: "value" },
    prefer: "return=representation",
    body: { value: order, updated_at: order.updatedAt },
  });
  if (Array.isArray(updated) && updated.length) return updated[0].value;
  throw new ApiError(409, "This QR order has already been handled.");
}

function queryValue(request, name) {
  const value = request.query && request.query[name];
  return Array.isArray(value) ? String(value[0] || "") : String(value || "");
}

module.exports = {
  ApiError,
  configureTables,
  createOrder,
  getMenu,
  getPendingOrders,
  queryValue,
  readJson,
  requireMethod,
  sendJson,
  updateOrderStatus,
  withApi,
};

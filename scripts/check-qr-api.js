"use strict";

const assert = require("node:assert/strict");

const qrConfig = require("../api/qr/config.js");
const qrMenu = require("../api/qr/menu.js");
const qrOrders = require("../api/qr/orders.js");
const qrOrderStatus = require("../api/qr/orders/[id]/status.js");
const originalFetch = global.fetch;

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: "",
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(value = "") {
      this.body = value;
    },
  };
}

async function invoke(handler, method, query = {}, body) {
  const response = createResponse();
  await handler({ method, query, body }, response);
  return {
    status: response.statusCode,
    headers: response.headers,
    body: response.body ? JSON.parse(response.body) : null,
  };
}

function createSupabaseStub() {
  const state = new Map();
  state.set("raswanti.products.v1", {
    key: "raswanti.products.v1",
    value: [{ id: "item-1", name: "Test item", category: "Snack", price: 40 }],
    updated_at: new Date().toISOString(),
  });
  state.set("raswanti.taxRate.v1", {
    key: "raswanti.taxRate.v1",
    value: 5,
    updated_at: new Date().toISOString(),
  });

  return async (input, options = {}) => {
    const url = new URL(input);
    const query = url.searchParams;
    const method = options.method || "GET";
    let rows = [...state.values()];

    if (method === "GET") {
      const keyFilter = query.get("key") || "";
      if (keyFilter.startsWith("eq.")) rows = rows.filter((row) => row.key === keyFilter.slice(3));
      if (keyFilter.startsWith("like.")) rows = rows.filter((row) => row.key.startsWith(keyFilter.slice(5).replace(/%$/, "")));
      const statusFilter = query.get("value->>status");
      if (statusFilter) rows = rows.filter((row) => row.value && row.value.status === statusFilter.replace(/^eq\./, ""));
      const idFilter = query.get("value->>id");
      if (idFilter) rows = rows.filter((row) => row.value && row.value.id === idFilter.replace(/^eq\./, ""));
      const limit = Number(query.get("limit"));
      if (limit > 0) rows = rows.slice(0, limit);
      return response(200, rows);
    }

    if (method === "POST") {
      const submitted = JSON.parse(options.body);
      const prefer = options.headers.Prefer || "";
      const returned = [];
      for (const row of submitted) {
        if (state.has(row.key) && prefer.includes("resolution=ignore-duplicates")) continue;
        state.set(row.key, row);
        returned.push(row);
      }
      return response(201, returned);
    }

    if (method === "PATCH") {
      const keyFilter = query.get("key") || "";
      const key = keyFilter.replace(/^eq\./, "");
      const current = state.get(key);
      const statusFilter = query.get("value->>status");
      if (current && (!statusFilter || current.value.status === statusFilter.replace(/^eq\./, ""))) {
        const patch = JSON.parse(options.body);
        const updated = { ...current, ...patch };
        state.set(key, updated);
        return response(200, [updated]);
      }
      return response(200, []);
    }

    return response(405, { message: "Unsupported method." });
  };
}

function response(status, value) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() {
      return JSON.stringify(value);
    },
  };
}

async function run() {
  global.fetch = createSupabaseStub();
  const tableToken = "table-4-qr-token-000000000000";
  const alternateTokens = [1, 2, 3, 4].map((number) => `table-${number}-qr-token-000000000000`);
  const firstConfig = await invoke(qrConfig, "POST", {}, {
    tables: [1, 2, 3, 4].map((number, index) => ({ number, token: alternateTokens[index] })),
  });
  assert.equal(firstConfig.status, 200);
  assert.equal(firstConfig.body.tables.length, 4);

  const secondConfig = await invoke(qrConfig, "POST", {}, {
    tables: [1, 2, 3, 4].map((number) => ({ number, token: `replacement-${number}-qr-token-0000000` })),
  });
  assert.equal(secondConfig.body.tables[3].token, tableToken, "reopening the app must preserve printed QR tokens");

  const menu = await invoke(qrMenu, "GET", { token: tableToken });
  assert.equal(menu.status, 200);
  assert.equal(menu.body.table, 4);
  assert.equal(menu.body.products[0].price, 40);
  assert.equal(menu.body.taxRate, 5);
  const invalidMenu = await invoke(qrMenu, "GET", { token: "unknown-token-000000000000" });
  assert.equal(invalidMenu.status, 404);

  const requestId = "request-00000000-0000-4000-8000-000000000001";
  const submission = {
    token: tableToken,
    requestId,
    items: [{ id: "item-1", quantity: 2, price: 1 }],
  };
  const firstOrder = await invoke(qrOrders, "POST", {}, submission);
  assert.equal(firstOrder.status, 201);
  assert.equal(firstOrder.body.order.items[0].price, 40, "the saved menu price must override a guest-supplied price");
  assert.equal(firstOrder.body.order.total, 84);
  assert.equal(firstOrder.body.order.table, 4);
  const duplicate = await invoke(qrOrders, "POST", {}, submission);
  assert.equal(duplicate.status, 200);
  assert.equal(duplicate.body.duplicate, true);
  assert.equal(duplicate.body.order.id, firstOrder.body.order.id);

  const pending = await invoke(qrOrders, "GET");
  assert.equal(pending.status, 200);
  assert.equal(pending.body.orders.length, 1);
  const accepted = await invoke(qrOrderStatus, "POST", { id: firstOrder.body.order.id }, { status: "accepted" });
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.order.status, "accepted");
  const alreadyHandled = await invoke(qrOrderStatus, "POST", { id: firstOrder.body.order.id }, { status: "rejected" });
  assert.equal(alreadyHandled.status, 409);
  const emptyQueue = await invoke(qrOrders, "GET");
  assert.deepEqual(emptyQueue.body.orders, []);

  const invalidItems = await invoke(qrOrders, "POST", {}, {
    token: tableToken,
    requestId: "request-00000000-0000-4000-8000-000000000002",
    items: [{ id: "missing", quantity: 1 }],
  });
  assert.equal(invalidItems.status, 400);
  const preflight = await invoke(qrOrders, "OPTIONS");
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers["access-control-allow-origin"], "*");

  console.log("Hosted QR API checks passed: persistent config, trusted menu prices, idempotency, CORS, and staff queue.");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  global.fetch = originalFetch;
});

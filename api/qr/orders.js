"use strict";

const { createOrder, getPendingOrders, readJson, requireMethod, sendJson, withApi } = require("./_shared.js");

module.exports = withApi(async (request, response) => {
  if (request.method === "GET") {
    sendJson(response, 200, await getPendingOrders());
    return;
  }
  requireMethod(request, "POST");
  const result = await createOrder(await readJson(request));
  sendJson(response, result.duplicate ? 200 : 201, result);
});

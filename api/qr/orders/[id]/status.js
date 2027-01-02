"use strict";

const { queryValue, readJson, requireMethod, sendJson, updateOrderStatus, withApi } = require("../../_shared.js");

module.exports = withApi(async (request, response) => {
  requireMethod(request, "POST");
  const value = await readJson(request);
  const order = await updateOrderStatus(queryValue(request, "id"), value.status);
  sendJson(response, 200, { order });
});

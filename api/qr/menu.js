"use strict";

const { getMenu, queryValue, requireMethod, sendJson, withApi } = require("./_shared.js");

module.exports = withApi(async (request, response) => {
  requireMethod(request, "GET");
  const result = await getMenu(queryValue(request, "token"));
  sendJson(response, 200, result);
});

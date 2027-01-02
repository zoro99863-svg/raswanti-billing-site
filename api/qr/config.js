"use strict";

const { configureTables, readJson, requireMethod, sendJson, withApi } = require("./_shared.js");

module.exports = withApi(async (request, response) => {
  requireMethod(request, "POST");
  const result = await configureTables(await readJson(request));
  sendJson(response, 200, result);
});

"use strict";

async function renderQrPrintSheet() {
  const params = new URLSearchParams(window.location.search);
  let tables;
  try {
    tables = JSON.parse(params.get("tables") || "[]");
  } catch {
    throw new Error("The table QR list is invalid. Reopen it from More.");
  }
  if (!Array.isArray(tables) || tables.length === 0 ||
      tables.some((table) => !Number.isSafeInteger(Number(table.number)) || !/^[a-zA-Z0-9-]{20,64}$/.test(table.token))) {
    throw new Error("No valid table QR codes were provided. Reopen the print sheet from More.");
  }

  const configuredBase = params.get("base");
  const orderBase = configuredBase
    ? new URL("order.html", `${configuredBase.replace(/\/+$/, "")}/`)
    : new URL("./order.html", window.location.href);
  const grid = document.querySelector("#qrPrintGrid");
  grid.innerHTML = tables.map((table) => `
    <article class="qr-print-card">
      <p class="eyebrow">RASWANTI</p>
      <h2>Table ${Number(table.number)}</h2>
      <canvas data-qr-token="${table.token}" aria-label="QR code for Table ${Number(table.number)}"></canvas>
      <strong>Scan to order</strong>
      <p>Pay at the counter</p>
    </article>`).join("");

  for (const table of tables) {
    const canvas = grid.querySelector(`[data-qr-token="${table.token}"]`);
    const target = new URL(orderBase);
    target.searchParams.set("token", table.token);
    await window.RaswantiQRCode.toCanvas(canvas, target.toString(), {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 240,
    });
  }
}

document.querySelector("#printQrSheetButton").addEventListener("click", () => window.print());

void renderQrPrintSheet().catch((error) => {
  console.error("Could not render table QR codes.", error);
  const element = document.querySelector("#qrPrintError");
  element.textContent = error && error.message ? error.message : "Could not render the table QR codes.";
  element.hidden = false;
});

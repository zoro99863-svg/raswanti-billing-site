"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const indexPath = path.join(root, "index.html");
const requiredFiles = [
  "app.js",
  "thermal-print.js",
  "order-reporting.js",
  "qr-order.js",
  "qr-print.js",
  "qr-code.js",
  "order.html",
  "print-qrs.html",
  "api/qr/_shared.js",
  "api/qr/config.js",
  "api/qr/menu.js",
  "api/qr/orders.js",
  "api/qr/orders/[id]/status.js",
  "styles.css",
  "assets/raswanti-logo.jpeg",
  "manifest.webmanifest",
  "sw.js",
  "assets/QR.jpg",
  "assets/raswanti_menu_items.csv",
  "assets/ocr/tesseract.min.js",
  "assets/ocr/worker.min.js",
  "assets/ocr/lang-data/eng.traineddata.gz",
  "assets/ocr/lang-data/hin.traineddata.gz",
  "assets/ocr/core/tesseract-core.wasm.js",
  "assets/ocr/core/tesseract-core-lstm.wasm.js",
  "assets/ocr/core/tesseract-core-relaxedsimd.wasm.js",
  "assets/ocr/core/tesseract-core-relaxedsimd-lstm.wasm.js",
  "assets/ocr/core/tesseract-core-simd.wasm.js",
  "assets/ocr/core/tesseract-core-simd-lstm.wasm.js",
];
const failures = [];

if (!fs.existsSync(indexPath)) {
  console.error("Missing required file: index.html");
  process.exit(1);
}

for (const relativePath of requiredFiles) {
  if (!fs.existsSync(path.join(root, relativePath))) failures.push(`Missing required file: ${relativePath}`);
}

const html = fs.readFileSync(indexPath, "utf8");
const referencePattern = /\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi;
for (const match of html.matchAll(referencePattern)) {
  const reference = match[2].trim();
  if (!reference || reference.startsWith("#") || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(reference)) continue;
  const relativePath = decodeURIComponent(reference.split(/[?#]/, 1)[0]).replace(/[\\/]/g, path.sep);
  const resolvedPath = path.resolve(root, relativePath);
  if (resolvedPath !== root && !resolvedPath.startsWith(`${root}${path.sep}`)) {
    failures.push(`HTML resource escapes the site root: ${reference}`);
  } else if (!fs.existsSync(resolvedPath)) {
    failures.push(`Missing HTML resource: ${reference}`);
  }
}

if (failures.length) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log("Static deployment checks passed: local HTML resources and OCR assets are present.");

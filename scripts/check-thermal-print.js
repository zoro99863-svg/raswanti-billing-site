"use strict";

const assert = require("node:assert/strict");

let capturedBytes;
let capturedPrint;
const context = {
  font: "",
  measureText(text) {
    return { width: Array.from(text).length * 10 };
  },
  fillRect() {},
  fillText() {},
  getImageData(_x, _y, width, height) {
    const data = new Uint8ClampedArray(width * height * 4);
    data.fill(255);
    data[0] = 0;
    data[1] = 0;
    data[2] = 0;
    return { data };
  },
};

global.document = {
  createElement(name) {
    assert.equal(name, "canvas");
    return {
      width: 0,
      height: 0,
      getContext(type) {
        assert.equal(type, "2d");
        return context;
      },
    };
  },
};
global.window = {
  RaswantiThermalPrinter: {
    bytesToBase64(bytes) {
      capturedBytes = bytes;
      return "encoded-ticket";
    },
    ThermalPrinter: {
      async print(options) {
        capturedPrint = options;
      },
    },
  },
};

require("../thermal-print.js");

async function verifyTicket(paperWidth, transport) {
  const settings = { paperWidth, density: 180 };
  const ticket = window.RaswantiThermalPrint.renderKot({
    number: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    order: { modeLabel: "Takeaway", customer: "Test" },
    changes: [{ name: "Test item", quantity: 1 }],
  }, settings);
  const expectedWidth = paperWidth === 80 ? 576 : 384;
  const rowBytes = expectedWidth / 8;
  assert.equal(ticket.canvas.width, expectedWidth);

  await window.RaswantiThermalPrint.printCanvas(ticket.canvas, settings, {
    address: "00:11:22:33:44:55",
    transport,
  });

  const height = ticket.canvas.height;
  assert.deepEqual(Array.from(capturedBytes.slice(0, 13)), [
    0x1b, 0x40, 0x1b, 0x61, 0x00, 0x1d, 0x76, 0x30, 0x00,
    rowBytes & 0xff, rowBytes >> 8, height & 0xff, height >> 8,
  ]);
  assert.equal(capturedBytes.length, 17 + rowBytes * height);
  assert.equal(capturedBytes[13], 0x80, "the black first pixel should be encoded as a printed raster dot");
  assert.deepEqual(Array.from(capturedBytes.slice(-4)), [0x1b, 0x64, 0x04, 0x0a]);
  assert.equal(capturedPrint.transport, transport);
  assert.equal(capturedPrint.address, "00:11:22:33:44:55");
  assert.equal(capturedPrint.data, "encoded-ticket");
}

async function run() {
  await verifyTicket(58, "bluetooth");
  await verifyTicket(80, "ble");
  console.log("Thermal print checks passed: ESC/POS raster framing and Bluetooth/BLE targets.");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

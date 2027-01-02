"use strict";

const assert = require("node:assert/strict");

let capturedBytes;
let capturedPrint;
let webUsbChunks = [];
let webUsbDevice;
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
  isSecureContext: true,
  navigator: {
    usb: {
      async getDevices() {
        return webUsbDevice ? [webUsbDevice] : [];
      },
    },
  },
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

async function verifyTicket(paperWidth, transport, target = {}) {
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
    transport,
    address: "00:11:22:33:44:55",
    ...target,
  });

  const bytes = transport === "webusb"
    ? Uint8Array.from(webUsbChunks.flatMap((chunk) => Array.from(chunk)))
    : capturedBytes;
  const height = ticket.canvas.height;
  assert.deepEqual(Array.from(bytes.slice(0, 13)), [
    0x1b, 0x40, 0x1b, 0x61, 0x00, 0x1d, 0x76, 0x30, 0x00,
    rowBytes & 0xff, rowBytes >> 8, height & 0xff, height >> 8,
  ]);
  assert.equal(bytes.length, 17 + rowBytes * height);
  assert.equal(bytes[13], 0x80, "the black first pixel should be encoded as a printed raster dot");
  assert.deepEqual(Array.from(bytes.slice(-4)), [0x1b, 0x64, 0x04, 0x0a]);
  if (transport === "webusb") return;
  assert.equal(capturedPrint.transport, transport);
  if (transport === "usb") {
    assert.equal(capturedPrint.vendorId, target.vendorId);
    assert.equal(capturedPrint.productId, target.productId);
  } else {
    assert.equal(capturedPrint.address, "00:11:22:33:44:55");
  }
  assert.equal(capturedPrint.data, "encoded-ticket");
}

async function verifyWebUsb() {
  webUsbChunks = [];
  const alternate = {
    alternateSetting: 0,
    interfaceClass: 7,
    endpoints: [{ endpointNumber: 2, direction: "out", type: "bulk" }],
  };
  const configuration = {
    configurationValue: 1,
    interfaces: [{
      interfaceNumber: 3,
      alternate: { alternateSetting: 0 },
      alternates: [alternate],
    }],
  };
  webUsbDevice = {
    vendorId: 0x1234,
    productId: 0x5678,
    serialNumber: "test-printer",
    configurations: [configuration],
    configuration: null,
    async open() {},
    async close() {},
    async selectConfiguration(value) {
      assert.equal(value, 1);
      this.configuration = configuration;
    },
    async selectAlternateInterface() {},
    async claimInterface(number) {
      assert.equal(number, 3);
    },
    async releaseInterface(number) {
      assert.equal(number, 3);
    },
    async transferOut(endpoint, bytes) {
      assert.equal(endpoint, 2);
      webUsbChunks.push(Uint8Array.from(bytes));
      return { status: "ok", bytesWritten: bytes.length };
    },
  };
  const settings = { paperWidth: 58, density: 180 };
  const ticket = window.RaswantiThermalPrint.renderKot({
    number: 2,
    createdAt: "2026-01-01T00:00:00.000Z",
    order: { modeLabel: "Takeaway", customer: "Test" },
    changes: [{ name: "USB item", quantity: 1 }],
  }, settings);
  await window.RaswantiThermalPrint.validateWebUsbDevice(webUsbDevice);
  await window.RaswantiThermalPrint.printCanvas(ticket.canvas, settings, {
    transport: "webusb",
    vendorId: 0x1234,
    productId: 0x5678,
    serialNumber: "test-printer",
  });
  const bytes = Uint8Array.from(webUsbChunks.flatMap((chunk) => Array.from(chunk)));
  const rowBytes = 384 / 8;
  assert.deepEqual(Array.from(bytes.slice(0, 13)), [
    0x1b, 0x40, 0x1b, 0x61, 0x00, 0x1d, 0x76, 0x30, 0x00,
    rowBytes & 0xff, rowBytes >> 8, ticket.canvas.height & 0xff, ticket.canvas.height >> 8,
  ]);
  assert.equal(bytes.length, 17 + rowBytes * ticket.canvas.height);
  assert.equal(bytes[13], 0x80);
  assert.deepEqual(Array.from(bytes.slice(-4)), [0x1b, 0x64, 0x04, 0x0a]);
  assert.ok(webUsbChunks.length > 0);

  webUsbDevice = null;
  await assert.rejects(
    window.RaswantiThermalPrint.printCanvas(ticket.canvas, settings, {
      transport: "webusb",
      vendorId: 0x1234,
      productId: 0x5678,
    }),
    /no longer has permission/i,
  );
}

async function run() {
  await verifyTicket(58, "bluetooth");
  await verifyTicket(80, "ble");
  await verifyTicket(58, "usb", { vendorId: 0x1234, productId: 0x5678 });
  await verifyWebUsb();
  console.log("Thermal print checks passed: ESC/POS raster framing and Bluetooth, Android USB, and WebUSB targets.");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

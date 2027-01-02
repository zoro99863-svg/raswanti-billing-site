"use strict";

(() => {
  function createTicket(width, density) {
    const lines = [];
    const printableWidth = width - 24;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas printing is not available on this device.");

    function graphemes(text) {
      if (typeof Intl.Segmenter !== "function") return Array.from(text);
      return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (part) => part.segment);
    }

    function addLine(text, options = {}) {
      const size = options.size || 22;
      const height = options.height || size + 8;
      const weight = options.bold ? "700" : "400";
      context.font = `${weight} ${size}px Arial, sans-serif`;
      const content = String(text == null ? "" : text);
      let current = "";
      const wrapped = [];
      for (const character of graphemes(content)) {
        const next = current + character;
        if (current && context.measureText(next).width > printableWidth) {
          wrapped.push(current);
          current = character;
        } else current = next;
      }
      wrapped.push(current);
      for (const part of wrapped) lines.push({ text: part, size, height, weight, align: options.align || "left" });
      if (options.gap) lines.push({ gap: options.gap });
    }

    function addPair(label, value, options = {}) {
      const size = options.size || 19;
      const height = options.height || size + 7;
      context.font = `${options.bold ? "700" : "400"} ${size}px Arial, sans-serif`;
      const right = String(value == null ? "" : value);
      const rightWidth = context.measureText(right).width;
      const leftWidth = printableWidth - rightWidth - 12;
      let current = "";
      const wrapped = [];
      for (const character of graphemes(String(label == null ? "" : label))) {
        const next = current + character;
        if (current && context.measureText(next).width > leftWidth) {
          wrapped.push(current);
          current = character;
        } else current = next;
      }
      wrapped.push(current);
      for (let index = 0; index < wrapped.length; index += 1) {
        lines.push({
          left: wrapped[index],
          right: index === 0 ? right : "",
          size,
          height,
          weight: options.bold ? "700" : "400",
          align: "pair",
        });
      }
    }

    function divider() {
      lines.push({ divider: true, height: 15 });
    }

    function finish() {
      const contentHeight = lines.reduce((sum, line) => sum + (line.height || line.gap || 0), 20) + 20;
      canvas.width = width;
      canvas.height = contentHeight;
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, contentHeight);
      context.fillStyle = "#000";
      let y = 12;
      for (const line of lines) {
        if (line.gap) {
          y += line.gap;
          continue;
        }
        if (line.divider) {
          context.fillRect(12, y + 5, printableWidth, 2);
          y += line.height;
          continue;
        }
        context.font = `${line.weight} ${line.size}px Arial, sans-serif`;
        context.textBaseline = "top";
        if (line.align === "center") {
          context.textAlign = "center";
          context.fillText(line.text, width / 2, y);
        } else if (line.align === "pair") {
          context.textAlign = "left";
          context.fillText(line.left, 12, y);
          context.textAlign = "right";
          context.fillText(line.right, width - 12, y);
        } else {
          context.textAlign = "left";
          context.fillText(line.text, 12, y);
        }
        y += line.height;
      }
      return { canvas, density };
    }

    return { addLine, addPair, divider, finish };
  }

  function formatMoney(amount) {
    return `₹${Number(amount || 0).toFixed(2)}`;
  }

  async function renderReceipt(bill, settings) {
    const width = Number(settings.paperWidth) === 80 ? 576 : 384;
    const ticket = createTicket(width, Number(settings.density) || 180);
    ticket.addLine("RASWANTI", { size: 30, bold: true, align: "center", height: 38 });
    ticket.addLine("ICE CREAM & FAST FOOD", { size: 18, align: "center" });
    ticket.addLine("Thank you for visiting!", { size: 18, align: "center", gap: 8 });
    ticket.divider();
    ticket.addPair("Bill", bill.invoiceNumber, { size: 18 });
    ticket.addLine(new Date(bill.createdAt).toLocaleString("en-IN"), { size: 17 });
    ticket.addLine(`Customer: ${bill.customer || "Walk-in"}`, { size: 18 });
    ticket.divider();

    for (const item of bill.items || []) {
      ticket.addLine(item.name || "Item", { size: 20, bold: true });
      ticket.addPair(
        `${Number(item.quantity) || 0} x ${formatMoney(item.price)}`,
        formatMoney(item.amount != null ? item.amount : Number(item.price) * Number(item.quantity)),
        { size: 18, height: 25, gap: 5 },
      );
    }

    ticket.divider();
    ticket.addPair("Subtotal", formatMoney(bill.subtotal), { size: 18 });
    const manualDiscount = bill.manualDiscount != null
      ? Number(bill.manualDiscount) || 0
      : Math.max((Number(bill.discount) || 0) - (Number(bill.loyaltyDiscount) || 0), 0);
    if (manualDiscount) ticket.addPair("Discount", `-${formatMoney(manualDiscount)}`, { size: 18 });
    if (Number(bill.loyaltyDiscount)) ticket.addPair("Loyalty discount", `-${formatMoney(bill.loyaltyDiscount)}`, { size: 18 });
    if (Number(bill.tax)) ticket.addPair(`GST (${Number(bill.taxRate) || 0}%)`, formatMoney(bill.tax), { size: 18 });
    if (Number(bill.serviceCharge)) ticket.addPair("Service charge", formatMoney(bill.serviceCharge), { size: 18 });
    ticket.divider();
    ticket.addPair("TOTAL", formatMoney(bill.total), { size: 24, height: 32, bold: true, gap: 5 });
    ticket.addPair("Paid by", bill.paymentMethod || "Cash", { size: 18 });
    ticket.addLine("Have a sweet day!", { size: 18, align: "center", gap: 8 });
    ticket.addLine("Scan to Pay", { size: 18, align: "center", gap: 8 });
    ticket.addLine("", { gap: 94 });

    const qr = new Image();
    qr.src = "assets/QR.jpg";
    try {
      await qr.decode();
    } catch (error) {
      throw new Error("The payment QR image could not be loaded; the bill was not printed.", { cause: error });
    }
    const result = ticket.finish();
    const context = result.canvas.getContext("2d");
    context.drawImage(qr, (width - 160) / 2, result.canvas.height - 164, 160, 160);
    return result;
  }

  function renderKot(kot, settings) {
    const width = Number(settings.paperWidth) === 80 ? 576 : 384;
    const ticket = createTicket(width, Number(settings.density) || 180);
    const orderLabel = kot.order.table ? `Table ${kot.order.table}` : kot.order.modeLabel || "Order";
    ticket.addLine("RASWANTI", { size: 29, bold: true, align: "center", height: 38 });
    ticket.addLine("KITCHEN ORDER TICKET", { size: 21, bold: true, align: "center", gap: 8 });
    ticket.divider();
    ticket.addPair("KOT", `#${kot.number}`, { size: 20, bold: true });
    ticket.addPair("Order", orderLabel, { size: 19 });
    ticket.addLine(`Customer: ${kot.order.customer || "Walk-in"}`, { size: 19 });
    if (kot.order.note) ticket.addLine(`Note: ${kot.order.note}`, { size: 18 });
    ticket.addLine(new Date(kot.createdAt).toLocaleString("en-IN"), { size: 17 });
    if (kot.reprint) ticket.addLine("REPRINT", { size: 20, bold: true, align: "center" });
    ticket.divider();
    for (const item of kot.changes || []) {
      ticket.addLine(`${item.void ? "VOID: " : ""}${item.name || "Item"}`, { size: 22, bold: true });
      ticket.addLine(`${item.void ? "-" : ""}${Number(item.quantity) || 0}`, { size: 30, bold: true, height: 38 });
    }
    ticket.addLine("", { gap: 12 });
    return ticket.finish();
  }

  function toEscPos(canvas, density) {
    if (canvas.width % 8 !== 0) throw new Error("Thermal print width must be divisible by eight dots.");
    const image = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    const rowBytes = canvas.width / 8;
    const rasterLength = rowBytes * canvas.height;
    if (canvas.height > 65535) throw new Error("This ticket is too long to send to the printer.");
    const commands = new Uint8Array(17 + rasterLength);
    commands.set([0x1b, 0x40, 0x1b, 0x61, 0, 0x1d, 0x76, 0x30, 0, rowBytes & 0xff, rowBytes >> 8, canvas.height & 0xff, canvas.height >> 8], 0);
    const rasterStart = 13;
    const threshold = Math.max(120, Math.min(240, Number(density) || 180));
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        const pixel = (y * canvas.width + x) * 4;
        const luminance = (image.data[pixel] * 299 + image.data[pixel + 1] * 587 + image.data[pixel + 2] * 114) / 1000;
        if (image.data[pixel + 3] > 128 && luminance < threshold) {
          commands[rasterStart + y * rowBytes + (x >> 3)] |= 0x80 >> (x & 7);
        }
      }
    }
    commands.set([0x1b, 0x64, 0x04, 0x0a], rasterStart + rasterLength);
    return commands;
  }

  function findWebUsbOutput(configuration) {
    const candidates = [];
    for (const usbInterface of configuration.interfaces) {
      for (const alternate of usbInterface.alternates) {
        for (const endpoint of alternate.endpoints) {
          if (endpoint.direction === "out" && endpoint.type === "bulk") {
            const priority = alternate.interfaceClass === 7 ? 0 : alternate.interfaceClass === 0xff ? 1 : 2;
            candidates.push({ usbInterface, alternate, endpoint, priority });
          }
        }
      }
    }
    candidates.sort((left, right) => left.priority - right.priority);
    return candidates[0] || null;
  }

  async function validateWebUsbDevice(device) {
    if (!device) throw new Error("Choose a USB printer first.");
    let opened = false;
    try {
      await device.open();
      opened = true;
      if (!device.configuration) {
        const configuration = device.configurations[0];
        if (!configuration) throw new Error("The selected USB device has no active configuration.");
        await device.selectConfiguration(configuration.configurationValue);
      }
      if (!findWebUsbOutput(device.configuration)) {
        throw new Error("The selected USB device has no bulk OUT printer endpoint.");
      }
    } finally {
      if (opened) await device.close();
    }
  }

  async function printWebUsb(bytes, target) {
    const usb = window.navigator && window.navigator.usb;
    if (!window.isSecureContext || !usb || typeof usb.getDevices !== "function") {
      throw new Error("USB printing from the website requires HTTPS and a browser with WebUSB support.");
    }
    const devices = await usb.getDevices();
    const matches = devices.filter((device) =>
      device.vendorId === Number(target.vendorId) &&
      device.productId === Number(target.productId) &&
      (!target.serialNumber || device.serialNumber === target.serialNumber));
    if (matches.length === 0) {
      throw new Error("This website no longer has permission for the selected USB printer. Reconnect it from More.");
    }
    if (matches.length > 1) {
      throw new Error("More than one matching USB printer is authorized. Disconnect the other printer and retry.");
    }

    const device = matches[0];
    let opened = false;
    let claimedInterfaceNumber = null;
    try {
      await device.open();
      opened = true;
      if (!device.configuration) {
        const configuration = device.configurations[0];
        if (!configuration) throw new Error("The selected USB device has no active configuration.");
        await device.selectConfiguration(configuration.configurationValue);
      }
      const output = findWebUsbOutput(device.configuration);
      if (!output) throw new Error("The selected USB device has no bulk OUT printer endpoint.");
      if (device.configuration.interfaces
        .find((entry) => entry.interfaceNumber === output.usbInterface.interfaceNumber)
        .alternate.alternateSetting !== output.alternate.alternateSetting) {
        await device.selectAlternateInterface(output.usbInterface.interfaceNumber, output.alternate.alternateSetting);
      }
      await device.claimInterface(output.usbInterface.interfaceNumber);
      claimedInterfaceNumber = output.usbInterface.interfaceNumber;
      for (let offset = 0; offset < bytes.length; offset += 4096) {
        const chunk = bytes.subarray(offset, Math.min(offset + 4096, bytes.length));
        const result = await device.transferOut(output.endpoint.endpointNumber, chunk);
        if (result.status !== "ok" || result.bytesWritten !== chunk.length) {
          throw new Error("The USB printer did not accept the complete ticket data.");
        }
      }
    } finally {
      try {
        if (claimedInterfaceNumber !== null) await device.releaseInterface(claimedInterfaceNumber);
      } finally {
        if (opened) await device.close();
      }
    }
  }

  function printCanvas(canvas, settings, device) {
    const bytes = toEscPos(canvas, settings.density);
    if (device.transport === "webusb") return printWebUsb(bytes, device);

    const plugin = window.RaswantiThermalPrinter;
    if (!plugin || !plugin.ThermalPrinter || !plugin.bytesToBase64) {
      throw new Error("Direct printer transport is not available in this app.");
    }
    const data = plugin.bytesToBase64(bytes);
    let target;
    if (device.transport === "usb") {
      target = { transport: "usb", vendorId: Number(device.vendorId), productId: Number(device.productId) };
    } else if (device.transport === "ble") {
      target = { transport: "ble", address: device.address };
    } else if (device.transport === "bluetooth") {
      target = { transport: "bluetooth", address: device.address };
    } else {
      throw new Error("The selected printer transport is not supported.");
    }
    return plugin.ThermalPrinter.print({ ...target, data });
  }

  window.RaswantiThermalPrint = { renderReceipt, renderKot, printCanvas, validateWebUsbDevice };
})();

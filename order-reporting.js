"use strict";

(function exposeOrderReporting(root) {
  const labels = {
    "dine-in": "Dine-in",
    takeaway: "Takeaway",
    delivery: "Delivery",
    counter: "Counter sale",
    unrecorded: "Not recorded",
  };

  function getOrderType(record) {
    const value = record && (record.orderMode || record.mode);
    return Object.prototype.hasOwnProperty.call(labels, value) && value !== "unrecorded"
      ? value
      : "unrecorded";
  }

  function summarizeBillsByOrderType(bills) {
    const summary = Object.fromEntries(
      Object.keys(labels).map((type) => [type, { orders: 0, items: 0, sales: 0 }]),
    );
    for (const bill of Array.isArray(bills) ? bills : []) {
      const totals = summary[getOrderType(bill)];
      totals.orders += 1;
      totals.sales += Number.isFinite(Number(bill && bill.total)) ? Number(bill.total) : 0;
      for (const item of Array.isArray(bill && bill.items) ? bill.items : []) {
        const quantity = Number(item && item.quantity);
        if (Number.isFinite(quantity) && quantity > 0) totals.items += quantity;
      }
    }
    return summary;
  }

  const api = {
    getOrderType,
    getOrderTypeLabel(type) {
      return labels[type] || labels.unrecorded;
    },
    summarizeBillsByOrderType,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.RaswantiOrderReporting = api;
})(typeof window === "undefined" ? globalThis : window);

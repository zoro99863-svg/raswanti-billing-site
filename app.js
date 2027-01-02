"use strict";

const IS_LOCAL_PREVIEW = new URLSearchParams(window.location.search).get("localPreview") === "1";
const PREVIEW_STORAGE_PREFIX = IS_LOCAL_PREVIEW ? "raswanti.qrPreview." : "";
const STORAGE_KEYS = {
  products: `${PREVIEW_STORAGE_PREFIX}raswanti.products.v1`,
  bills: `${PREVIEW_STORAGE_PREFIX}raswanti.bills.v1`,
  customers: `${PREVIEW_STORAGE_PREFIX}raswanti.customers.v1`,
  taxRate: `${PREVIEW_STORAGE_PREFIX}raswanti.taxRate.v1`,
  runningOrders: `${PREVIEW_STORAGE_PREFIX}raswanti.runningOrders.v1`,
  tables: `${PREVIEW_STORAGE_PREFIX}raswanti.tables.v1`,
};
const SUPABASE_URL = "https://fjwgwukajcdegtrryoyx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_j6BEt2_LzrKCJl7L4w0m4w_w86xs61Y";
const QR_API_ORIGIN = "https://raswanti-billing.vercel.app";
const raswantiSupabase = IS_LOCAL_PREVIEW ? null : window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const CSV_RESET_KEY = `${PREVIEW_STORAGE_PREFIX}raswanti.csv-reset.v1`;
const CSV_RESET_VERSION = "2026-12-26-menu-v1";
const TABLE_QR_TOKENS_KEY = `${PREVIEW_STORAGE_PREFIX}raswanti.tableQrTokens.v1`;
const LOCAL_PREVIEW_SEED_KEY = `${PREVIEW_STORAGE_PREFIX}raswanti.localQrPreviewSeed.v1`;
const PRINTER_SETTINGS_KEY = `${PREVIEW_STORAGE_PREFIX}raswanti.printerSettings.v1`;
const DEFAULT_PRINTER_SETTINGS = {
  paperWidth: 58,
  density: 180,
  name: "",
  address: "",
  transport: "bluetooth",
  vendorId: null,
  productId: null,
  serialNumber: "",
};

const starterProducts = [
  { id: "menu-double-cheese", name: "Double Cheese", category: "Pizza", price: 150 },
  { id: "menu-veggies-cheese", name: "Veggies Cheese", category: "Pizza", price: 130 },
  { id: "menu-veggies-cheese-corn", name: "Veggies Cheese Corn", category: "Pizza", price: 160 },
  { id: "menu-classic-pizza", name: "Classic Pizza", category: "Pizza", price: 100 },
  { id: "menu-margherita-cheese", name: "Margherita Cheese", category: "Pizza", price: 120 },
  { id: "menu-corn-pizza", name: "Corn Pizza", category: "Pizza", price: 130 },
  { id: "menu-jain-pizza", name: "Jain Pizza", category: "Pizza", price: 140 },
  { id: "menu-paneer-tandoori-pizza", name: "Paneer Tandoori Pizza", category: "Pizza", price: 180 },
  { id: "menu-farm-house-pizza", name: "Farm House Pizza", category: "Pizza", price: 200 },
  { id: "menu-paneer-spicy-supreme", name: "Paneer Spicy Supreme", category: "Pizza", price: 240 },
  { id: "menu-veggies-paradise", name: "Veggies Paradise", category: "Pizza", price: 230 },
  { id: "menu-town-special-pizza", name: "Town Special Pizza", category: "Pizza", price: 270 },
  { id: "menu-aalu-tikki-burger", name: "Aalu Tikki Burger", category: "Burger", price: 40 },
  { id: "menu-veggie-tikki-burger", name: "Veggie Tikki Burger", category: "Burger", price: 50 },
  { id: "menu-aloo-tikki-cheese-burger", name: "Aloo Tikki Cheese Burger", category: "Burger", price: 60 },
  { id: "menu-veggies-cheese-burger", name: "Veggies Cheese Burger", category: "Burger", price: 70 },
  { id: "menu-cheese-corn-burger", name: "Cheese Corn Burger", category: "Burger", price: 80 },
  { id: "menu-double-cheese-burger", name: "Double Cheese Burger", category: "Burger", price: 80 },
  { id: "menu-spicy-chilli-cheese-burger", name: "Spicy Chilli Cheese Burger", category: "Burger", price: 80 },
  { id: "menu-paneer-n-corn-burger", name: "Paneer N Corn Burger", category: "Burger", price: 100 },
  { id: "menu-paneer-tikka-burger", name: "Paneer Tikka Burger", category: "Burger", price: 90 },
  { id: "menu-double-tikki-burger", name: "Double Tikki Burger", category: "Burger", price: 100 },
  { id: "menu-peri-peri-fries", name: "Peri Peri Fries", category: "French Fries", price: 80 },
  { id: "menu-cheese-fries", name: "Cheese Fries", category: "French Fries", price: 100 },
  { id: "menu-classic-french-fries", name: "Classic French Fries", category: "French Fries", price: 70 },
  { id: "menu-masala-fries", name: "Masala Fries", category: "French Fries", price: 80 },
  { id: "menu-strong-coffee", name: "Strong Coffee", category: "Cold Coffee", price: 80 },
  { id: "menu-classic-coffee", name: "Classic Coffee", category: "Cold Coffee", price: 70 },
  { id: "menu-mocha-cold-coffee", name: "Mocha Cold Coffee", category: "Cold Coffee", price: 100 },
  { id: "menu-coffee-with-ice-cream", name: "Coffee with Ice Cream", category: "Cold Coffee", price: 100 },
  { id: "menu-cheese-garlic-bread", name: "Cheese Garlic Bread", category: "Garlic Bread", price: 70 },
  { id: "menu-cheese-n-corn-garlic-bread", name: "Cheese n Corn Garlic Bread", category: "Garlic Bread", price: 80 },
  { id: "menu-chilli-spicy-garlic-bread", name: "Chilli Spicy Garlic Bread", category: "Garlic Bread", price: 90 },
  { id: "menu-exotic-garlic-bread", name: "Exotic Garlic Bread", category: "Garlic Bread", price: 100 },
  { id: "menu-classic-maggi", name: "Classic Maggi", category: "Maggi", price: 40 },
  { id: "menu-double-masala-maggi", name: "Double Masala Maggi", category: "Maggi", price: 50 },
  { id: "menu-veggies-maggi", name: "Veggies Maggi", category: "Maggi", price: 60 },
  { id: "menu-hot-spicy-maggi", name: "Hot & Spicy Maggi", category: "Maggi", price: 60 },
  { id: "menu-cheese-maggi", name: "Cheese Maggi", category: "Maggi", price: 70 },
  { id: "menu-spicy-cheese-maggi", name: "Spicy Cheese Maggi", category: "Maggi", price: 90 },
  { id: "menu-cheese-n-corn-maggi", name: "Cheese n Corn Maggi", category: "Maggi", price: 90 },
  { id: "menu-butter-masala-corn", name: "Butter Masala Corn", category: "Corn & Paneer", price: 50 },
  { id: "menu-chaat-masala-corn", name: "Chaat Masala Corn", category: "Corn & Paneer", price: 70 },
  { id: "menu-peri-peri-corn", name: "Peri Peri Corn", category: "Corn & Paneer", price: 60 },
  { id: "menu-paneer-corn-chaat", name: "Paneer Corn Chaat", category: "Corn & Paneer", price: 100 },
  { id: "menu-paneer-chilli", name: "Paneer Chilli (Dry/Gravy)", category: "Corn & Paneer", price: 150 },
  { id: "menu-veggies-classic-sandwich", name: "Veggies Classic Sandwich", category: "Grilled Sandwich", price: 60 },
  { id: "menu-cheese-veggies-sandwich", name: "Cheese Veggies Sandwich", category: "Grilled Sandwich", price: 70 },
  { id: "menu-cheese-corn-sandwich", name: "Cheese Corn Sandwich", category: "Grilled Sandwich", price: 80 },
  { id: "menu-spicy-chilli-cheese-sandwich", name: "Spicy Chilli Cheese Sandwich", category: "Grilled Sandwich", price: 80 },
  { id: "menu-bombay-masala-sandwich", name: "Bombay Masala Sandwich", category: "Grilled Sandwich", price: 90 },
  { id: "menu-paneer-tikki-sandwich", name: "Paneer Tikki Sandwich", category: "Grilled Sandwich", price: 90 },
  { id: "menu-paneer-corn-sandwich", name: "Paneer & Corn Sandwich Sandwich", category: "Grilled Sandwich", price: 110 },
  { id: "menu-pizza-style-sandwich", name: "Pizza Style Sandwich", category: "Grilled Sandwich", price: 120 },
  { id: "menu-special-sandwich", name: "Special Sandwich", category: "Grilled Sandwich", price: 150 },
  { id: "menu-chilli-garlic-poppers", name: "Chilli garlic poppers", category: "Nuggets", price: 70 },
  { id: "menu-sabudana-vada", name: "Sabudana Vada", category: "Nuggets", price: 60 },
  { id: "menu-potato-cheese-shots", name: "Potato Cheese Shots", category: "Nuggets", price: 90 },
  { id: "menu-cheese-cigar-roll", name: "Cheese Cigar Roll", category: "Nuggets", price: 90 },
  { id: "menu-hara-bhara-kebab", name: "Hara Bhara Kebab", category: "Nuggets", price: 70 },
  { id: "menu-dabeli", name: "Dabeli", category: "Dabeli", price: 40 },
  { id: "menu-cheese-dabeli", name: "Cheese Dabeli", category: "Dabeli", price: 60 },
  { id: "menu-spicy-schezwan-dabeli", name: "Spicy Schezwan Dabeli", category: "Dabeli", price: 50 },
  { id: "menu-cheese-garlic-dabeli", name: "Cheese Garlic Dabeli", category: "Dabeli", price: 70 },
  { id: "menu-vanilla-shake", name: "Vanilla Shake", category: "Shakes", price: 60 },
  { id: "menu-banana-shake", name: "Banana Shake", category: "Shakes", price: 70 },
  { id: "menu-chocolate-shake", name: "Chocolate Shake", category: "Shakes", price: 80 },
  { id: "menu-oreo-shake", name: "Oreo Shake", category: "Shakes", price: 80 },
  { id: "menu-kitkat-shake", name: "Kitkat Shake", category: "Shakes", price: 80 },
  { id: "menu-bourbon-shake", "name": "Bourbon Shake", category: "Shakes", price: 80 },
  { id: "menu-strawberry-shake", name: "Strawberry Shake", category: "Shakes", price: 80 },
  { id: "menu-hot-coffee", name: "Hot Coffee", category: "Hot Beverages", price: 20 },
  { id: "menu-black-coffee", name: "Black Coffee", category: "Hot Beverages", price: 20 },
  { id: "menu-hot-chocolate", name: "Hot Chocolate", category: "Hot Beverages", price: 50 },
  { id: "menu-vada-pav", name: "Vada Pav", category: "Bombay Vada Pav", price: 40 },
  { id: "menu-spicy-vada-pav", name: "Spicy Vada Pav", category: "Bombay Vada Pav", price: 45 },
  { id: "menu-cheese-vada-pav", name: "Cheese Vada Pav", category: "Bombay Vada Pav", price: 50 },
  { id: "menu-the-burger-combo", name: "The Burger Combo", category: "Combos", price: 150 },
  { id: "menu-the-sandwich-combo", name: "The Sandwich Combo", category: "Combos", price: 200 },
  { id: "menu-the-pizza-combo", name: "The Pizza Combo", category: "Combos", price: 250 },
];

const categoryIcons = {
  "ice cream": "🍨",
  "fast food": "🍔",
  beverages: "🥤",
  snacks: "🍟",
};
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const $ = (selector) => document.querySelector(selector);
const elements = {
  notice: $("#notice"),
  toast: $("#toast"),
  homeView: $("#homeView"),
  billingView: $("#billingView"),
  billsView: $("#billsView"),
  productsView: $("#productsView"),
  moreView: $("#moreView"),
  runningView: $("#runningView"),
  categoryList: $("#categoryList"),
  productGrid: $("#productGrid"),
  emptyProducts: $("#emptyProducts"),
  cartItems: $("#cartItems"),
  emptyCart: $("#emptyCart"),
  subtotal: $("#subtotalAmount"),
  discount: $("#discountInput"),
  taxRate: $("#taxRateInput"),
  taxAmount: $("#taxAmount"),
  total: $("#totalAmount"),
  checkoutTotal: $("#checkoutTotal"),
  checkoutButton: $("#checkoutButton"),
  customer: $("#customerName"),
  checkoutDialog: $("#checkoutDialog"),
  checkoutForm: $("#checkoutForm"),
  paymentTotal: $("#paymentTotal"),
  paymentMethod: $("#paymentMethod"),
  cashReceivedField: $("#cashReceivedField"),
  cashReceived: $("#cashReceived"),
  changeRow: $("#changeRow"),
  changeAmount: $("#changeAmount"),
  checkoutError: $("#checkoutError"),
  productDialog: $("#productDialog"),
  productForm: $("#productForm"),
  productDialogTitle: $("#productDialogTitle"),
  productName: $("#productNameInput"),
  productCategory: $("#productCategoryInput"),
  productPrice: $("#productPriceInput"),
  productError: $("#productError"),
  menuImportDialog: $("#menuImportDialog"),
  menuPhotoInput: $("#menuPhotoInput"),
  menuCsvInput: $("#menuCsvInput"),
  menuImportStatus: $("#menuImportStatus"),
  menuImportError: $("#menuImportError"),
  menuImportProgress: $("#menuImportProgress"),
  menuImportProgressText: $("#menuImportProgressText"),
  menuImportProgressBar: $("#menuImportProgressBar"),
  menuImportReview: $("#menuImportReview"),
  menuImportSummary: $("#menuImportSummary"),
  menuImportRows: $("#menuImportRows"),
  importMenuProductsButton: $("#importMenuProductsButton"),
  receiptDialog: $("#receiptDialog"),
  receiptContent: $("#receiptContent"),
  billRows: $("#billRows"),
  billSearch: $("#billSearch"),
  productRows: $("#productRows"),
  emptyBills: $("#emptyBills"),
  emptyProductRows: $("#emptyProductRows"),
  runningOrdersGrid: $("#runningOrdersGrid"),
  emptyRunningOrders: $("#emptyRunningOrders"),
  runningOrderDialog: $("#runningOrderDialog"),
  mobileRunningFab: $("#mobileRunningFab"),
  customerDialog: $("#customerDialog"),
  customerForm: $("#customerForm"),
  customerPhone: $("#customerPhone"),
  customerName: $("#customerNameInput"),
  customerLoyaltyDiscount: $("#customerLoyaltyDiscount"),
  customerError: $("#customerError"),
  kotDialog: $("#kotDialog"),
  kotContent: $("#kotContent"),
  tableRail: $(".table-rail"),
  orderTableSelect: $("#orderTableSelect"),
  orderProducts: $("#orderProducts"),
  orderItemCategory: $("#orderItemCategory"),
  orderItems: $("#orderItems"),
  orderSubtotal: $("#orderSubtotal"),
  orderDiscount: $("#orderDiscount"),
  orderServiceCharge: $("#orderServiceCharge"),
  orderTaxRateLabel: $("#orderTaxRateLabel"),
  orderTaxAmount: $("#orderTaxAmount"),
  orderDialogTotal: $("#orderDialogTotal"),
};

let storageReadFailed = false;
let toastTimer;
let activeCategory = "All";
let activeDashboardMetric = "sales";
let cart = new Map();
let products = readCollection(STORAGE_KEYS.products, starterProducts);
let bills = readCollection(STORAGE_KEYS.bills, []);
let customers = readCollection(STORAGE_KEYS.customers, []);
let runningOrders = readCollection(STORAGE_KEYS.runningOrders, []);
let tableNumbers = readTableNumbers();
let tableQrTokens = readTableQrTokens(tableNumbers);
let taxRate = readTaxRate();
let orderCart = new Map();
let activeRunningFilter = "all";
let activeViewName = "home";
let editingRunningOrderId = "";
let activeOrderTaxRate = 0;
let activeOrderMode = "dine-in";
let activeOrderTable = "";
let activeOrderKOT = { kotNumber: 0, kotSentItems: [], kotHistory: [] };
let pendingKOT = null;
let printerSettingsLoadError = null;
let printerSettings = readPrinterSettings();
let availablePrinters = [];
let activeReceiptBill = null;
let isPrintingKOT = false;
let isPrintingReceipt = false;
let menuImportItems = [];
let activeCustomerLoyaltyPercent = 0;
let incomingQrOrders = [];
let hasFetchedIncomingQrOrders = false;
const seenIncomingQrOrderIds = new Set();
let qrOrderAudioContext = null;
let qrOrderAlertsEnabled = false;
let localQrBaseUrl = "";
let qrPollTimer = null;
let qrConfigSyncTimer = null;

function readPrinterSettings() {
  try {
    const saved = localStorage.getItem(PRINTER_SETTINGS_KEY);
    if (saved === null) return { ...DEFAULT_PRINTER_SETTINGS };
    const parsed = JSON.parse(saved);
    const validTransport = ["bluetooth", "ble", "usb", "webusb"].includes(parsed && parsed.transport);
    const vendorId = parsed && parsed.vendorId;
    const productId = parsed && parsed.productId;
    const hasValidUsbIds = Number.isInteger(vendorId) && vendorId >= 0 && vendorId <= 65535 &&
      Number.isInteger(productId) && productId >= 0 && productId <= 65535;
    if (!parsed || typeof parsed !== "object" || ![58, 80].includes(Number(parsed.paperWidth)) ||
        ![150, 180, 205].includes(Number(parsed.density)) ||
        typeof parsed.name !== "string" || typeof parsed.address !== "string" || !validTransport ||
        (["usb", "webusb"].includes(parsed.transport) && !hasValidUsbIds) ||
        (parsed.serialNumber != null && typeof parsed.serialNumber !== "string")) {
      throw new Error("Saved printer settings have an invalid format.");
    }
    return {
      paperWidth: Number(parsed.paperWidth),
      density: Number(parsed.density),
      name: parsed.name,
      address: parsed.address,
      transport: parsed.transport,
      vendorId: hasValidUsbIds ? vendorId : null,
      productId: hasValidUsbIds ? productId : null,
      serialNumber: typeof parsed.serialNumber === "string" ? parsed.serialNumber : "",
    };
  } catch (error) {
    printerSettingsLoadError = error;
    console.error("Could not read saved printer settings.", error);
    return { ...DEFAULT_PRINTER_SETTINGS };
  }
}

function savePrinterSettings() {
  try {
    localStorage.setItem(PRINTER_SETTINGS_KEY, JSON.stringify(printerSettings));
    printerSettingsLoadError = null;
    return true;
  } catch (error) {
    console.error("Could not save printer settings.", error);
    setPrinterStatus("Printer settings could not be saved on this device. Check local storage access and try again.", true);
    return false;
  }
}

function readCollection(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return fallback.map((entry) => ({ ...entry }));
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Saved data is not a list.");
    return parsed;
  } catch (error) {
    storageReadFailed = true;
    showNotice(`Could not read saved data (${key}). It has not been overwritten. Check this browser's storage before continuing.`);
    console.error("Could not read local billing data:", error);
    return fallback.map((entry) => ({ ...entry }));
  }
}

function readTaxRate() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.taxRate);
    if (stored === null) return 0;
    const rate = Number(stored);
    if (!Number.isFinite(rate) || rate < 0 || rate > 28) throw new Error("Saved GST rate is invalid.");
    return rate;
  } catch (error) {
    storageReadFailed = true;
    showNotice("Could not read your saved GST rate. Saved data has not been overwritten.");
    console.error("Could not read saved GST rate:", error);
    return 0;
  }
}

function readTableNumbers() {
  let numbers = IS_LOCAL_PREVIEW ? [1, 2, 3, 4] : [1];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.tables);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed) || parsed.some((number) => !Number.isSafeInteger(number) || number < 1)) {
        throw new Error("Saved table list is invalid.");
      }
      numbers = parsed;
    }
  } catch (error) {
    storageReadFailed = true;
    showNotice("Could not read the saved table list. Existing data has not been overwritten.");
    console.error("Could not read saved table list:", error);
  }
  for (const order of runningOrders) {
    if (!order || typeof order !== "object") continue;
    const number = Number(order.table);
    if (Number.isSafeInteger(number) && number > 0) numbers.push(number);
  }
  return [...new Set(numbers)].sort((a, b) => a - b);
}

function createTableQrToken() {
  if (!globalThis.crypto || typeof crypto.randomUUID !== "function") {
    throw new Error("This browser cannot securely create table QR codes.");
  }
  return crypto.randomUUID();
}

function readTableQrTokens(numbers) {
  let tokens = {};
  try {
    const stored = localStorage.getItem(TABLE_QR_TOKENS_KEY);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Saved table QR data has an invalid format.");
      }
      const entries = Object.entries(parsed);
      if (entries.some(([number, token]) =>
        !/^\d+$/.test(number) || !/^[a-zA-Z0-9-]{20,64}$/.test(token))) {
        throw new Error("Saved table QR data contains an invalid table or token.");
      }
      tokens = Object.fromEntries(entries);
    }
    for (const number of numbers) {
      if (!tokens[number]) tokens[number] = createTableQrToken();
    }
    localStorage.setItem(TABLE_QR_TOKENS_KEY, JSON.stringify(tokens));
    return tokens;
  } catch (error) {
    showNotice("Could not prepare table QR codes. Check browser storage and reload the local preview.");
    console.error("Could not read or create table QR tokens.", error);
    return tokens;
  }
}

function ensureTableQrToken(number) {
  if (!tableQrTokens[number]) tableQrTokens[number] = createTableQrToken();
  localStorage.setItem(TABLE_QR_TOKENS_KEY, JSON.stringify(tableQrTokens));
  return tableQrTokens[number];
}

function getQrTableNumbers() {
  return [...new Set([...tableNumbers, 1, 2, 3, 4])].sort((left, right) => left - right);
}

function removeTableQrToken(number) {
  if (!tableQrTokens[number]) return;
  const next = { ...tableQrTokens };
  delete next[number];
  localStorage.setItem(TABLE_QR_TOKENS_KEY, JSON.stringify(next));
  tableQrTokens = next;
}

function showNotice(message) {
  elements.notice.textContent = message;
  elements.notice.hidden = false;
}

function setSyncStatus(message) {
  const status = $("#syncStatus");
  if (status) status.textContent = message;
}

function save(key, value) {
  if (storageReadFailed) {
    showNotice("Saving is paused because existing browser data could not be read. Export or recover that data before continuing.");
    return false;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
    saveRemote(key, value);
    if ([STORAGE_KEYS.products, STORAGE_KEYS.tables, STORAGE_KEYS.taxRate].includes(key)) {
      queueQrConfigSync();
    }
    return true;
  } catch (error) {
    showNotice("Could not save. Your browser storage may be full or disabled. Export a backup and try again.");
    console.error("Could not save billing data:", error);
    return false;
  }
}

function saveBatch(entries) {
  if (storageReadFailed) {
    showNotice("Saving is paused because existing browser data could not be read. Export or recover that data before continuing.");
    return false;
  }
  let originalValues = [];
  try {
    originalValues = entries.map(({ key }) => localStorage.getItem(key));
    for (const entry of entries) localStorage.setItem(entry.key, JSON.stringify(entry.value));
    void saveToSupabase(entries);
    return true;
  } catch (error) {
    for (let index = Math.min(entries.length, originalValues.length) - 1; index >= 0; index -= 1) {
      try {
        const key = entries[index].key;
        const original = originalValues[index];
        if (original === null) localStorage.removeItem(key);
        else localStorage.setItem(key, original);
      } catch (rollbackError) {
        console.error("Could not restore saved billing data after a failed update:", rollbackError);
      }
    }
    showNotice("Could not save this update. Existing data was restored where possible; export a backup and check browser storage.");
    console.error("Could not save billing data together:", error);
    return false;
  }
}

async function saveToSupabase(entries) {
  if (!raswantiSupabase) {
    setSyncStatus(IS_LOCAL_PREVIEW ? "Local preview · isolated" : "Saved on this device");
    return;
  }
  try {
    const rows = entries.map(({ key, value }) => ({
      key,
      value,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await raswantiSupabase.from("raswanti_app_state").upsert(rows, { onConflict: "key" });
    if (error) throw error;
    setSyncStatus("Cloud sync active");
  } catch (error) {
    setSyncStatus("Cloud sync unavailable");
    console.error("Could not sync billing data to Supabase:", error);
    showNotice("Saved on this device, but cloud sync failed. Check the internet connection and Supabase setup.");
  }
}

function saveRemote(key, value) {
  void saveToSupabase([{ key, value }]);
}

const remoteStateKeys = [
  STORAGE_KEYS.products,
  STORAGE_KEYS.bills,
  STORAGE_KEYS.customers,
  STORAGE_KEYS.taxRate,
  STORAGE_KEYS.runningOrders,
  STORAGE_KEYS.tables,
];

async function syncSupabaseToApp() {
  if (!raswantiSupabase) {
    setSyncStatus(IS_LOCAL_PREVIEW ? "Local preview · isolated" : "Saved on this device");
    if (!IS_LOCAL_PREVIEW) showNotice("Supabase client could not load. Data will remain available in browser storage.");
    return;
  }
  try {
    const { data, error } = await raswantiSupabase
      .from("raswanti_app_state")
      .select("key,value")
      .in("key", remoteStateKeys);
    if (error) throw error;
    setSyncStatus("Cloud sync active");

    const { data: resetData, error: resetError } = await raswantiSupabase
      .from("raswanti_app_state")
      .select("value")
      .eq("key", CSV_RESET_KEY)
      .maybeSingle();
    if (resetError) throw resetError;

    if (!resetData || resetData.value !== CSV_RESET_VERSION) {
      const resetEntries = [
        { key: STORAGE_KEYS.products, value: starterProducts },
        { key: STORAGE_KEYS.bills, value: [] },
        { key: STORAGE_KEYS.customers, value: [] },
        { key: STORAGE_KEYS.taxRate, value: 0 },
        { key: STORAGE_KEYS.runningOrders, value: [] },
        { key: STORAGE_KEYS.tables, value: [1] },
        { key: CSV_RESET_KEY, value: CSV_RESET_VERSION },
      ];
      await saveToSupabase(resetEntries);
      for (const entry of resetEntries) {
        localStorage.setItem(entry.key, typeof entry.value === "string" ? JSON.stringify(entry.value) : JSON.stringify(entry.value));
      }
      products = starterProducts.map((entry) => ({ ...entry }));
      bills = [];
      customers = [];
      runningOrders = [];
      tableNumbers = [1];
      taxRate = 0;
      return;
    }

    const remote = new Map(data.map((row) => [row.key, row.value]));
    for (const key of remoteStateKeys) {
      if (!remote.has(key)) continue;
      const value = remote.get(key);
      localStorage.setItem(key, typeof value === "string" ? JSON.stringify(value) : JSON.stringify(value));
    }

    products = readCollection(STORAGE_KEYS.products, starterProducts);
    bills = readCollection(STORAGE_KEYS.bills, []);
    customers = readCollection(STORAGE_KEYS.customers, []);
    runningOrders = readCollection(STORAGE_KEYS.runningOrders, []);
    tableNumbers = readTableNumbers();
    taxRate = readTaxRate();
  } catch (error) {
    setSyncStatus("Cloud sync unavailable");
    console.error("Could not load billing data from Supabase:", error);
    showNotice("Using browser data because cloud sync could not connect. Complete Supabase setup, then refresh.");
  }
}

function money(value) {
  return currency.format(Number(value) || 0);
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function notify(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 2600);
}

function resetMenuImportDialog() {
  menuImportItems = [];
  elements.menuImportRows.replaceChildren();
  elements.menuImportReview.hidden = true;
  elements.menuImportProgress.hidden = true;
  elements.menuImportProgressBar.value = 0;
  elements.menuImportError.textContent = "";
  elements.menuImportError.hidden = true;
  elements.menuImportStatus.textContent = "Choose a menu photo or a CSV file. Scanned text stays on this device.";
}

function openMenuImportDialog(mode = "") {
  resetMenuImportDialog();
  if (!elements.menuImportDialog.open) elements.menuImportDialog.showModal();
  if (mode === "photo") elements.menuPhotoInput.click();
  if (mode === "csv") elements.menuCsvInput.click();
}

function showMenuImportError(message, error) {
  elements.menuImportError.textContent = message;
  elements.menuImportError.hidden = false;
  if (error) console.error("Menu import failed:", error);
}

function normalizedMenuName(value) {
  return String(value).trim().replace(/\s+/g, " ").toLowerCase();
}

function parseCsvRows(text) {
  let content = String(text).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  let delimiter = ",";
  const separatorRow = content.match(/^sep=(.)\n/i);
  if (separatorRow) {
    delimiter = separatorRow[1];
    content = content.slice(separatorRow[0].length);
  } else {
    const firstLine = content.split("\n", 1)[0];
    let quoted = false;
    let commas = 0;
    let semicolons = 0;
    let tabs = 0;
    for (let index = 0; index < firstLine.length; index += 1) {
      if (firstLine[index] === '"' && firstLine[index + 1] === '"') index += 1;
      else if (firstLine[index] === '"') quoted = !quoted;
      else if (!quoted && firstLine[index] === ",") commas += 1;
      else if (!quoted && firstLine[index] === ";") semicolons += 1;
      else if (!quoted && firstLine[index] === "\t") tabs += 1;
    }
    if (semicolons > commas && semicolons >= tabs) delimiter = ";";
    else if (tabs > commas && tabs > semicolons) delimiter = "\t";
  }

  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < content.length; index += 1) {
    const character = content[index];
    if (quoted) {
      if (character === '"' && content[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') quoted = false;
      else cell += character;
    } else if (character === '"' && cell.length === 0) quoted = true;
    else if (character === delimiter) {
      row.push(cell);
      cell = "";
    } else if (character === "\n") {
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += character;
  }
  if (quoted) throw new Error("CSV has an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function parseMenuPrice(value) {
  const cleaned = String(value).trim().replace(/[₹,\s]/g, "").replace(/^(?:rs\.?|inr)/i, "").replace(/(?:rs\.?|inr)$/i, "");
  if (!cleaned) return null;
  const price = Number(cleaned);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

function parseMenuCsv(text) {
  const rows = parseCsvRows(text);
  if (!rows.length) throw new Error("The CSV file is empty.");
  const headers = rows[0].map((value) => value.trim().toLowerCase().replace(/[₹()]/g, "").replace(/(?:rs\.?|inr)/g, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim());
  const nameHeaders = ["name", "item", "product", "item name", "product name", "menu item"];
  const priceHeaders = ["price", "rate", "selling price", "unit price", "amount", "mrp", "rs"];
  const categoryHeaders = ["category", "type", "group"];
  const nameIndex = headers.findIndex((value) => nameHeaders.includes(value));
  const priceIndex = headers.findIndex((value) => priceHeaders.includes(value));
  const hasHeader = nameIndex >= 0 && priceIndex >= 0;
  const categoryIndex = hasHeader ? headers.findIndex((value) => categoryHeaders.includes(value)) : (rows[0].length > 2 ? 1 : -1);
  const firstDataRow = hasHeader ? 1 : 0;
  const dataNameIndex = hasHeader ? nameIndex : 0;
  const dataPriceIndex = hasHeader ? priceIndex : Math.max(1, rows[0].length - 1);
  const seen = new Set();
  const items = [];
  let invalidCount = 0;
  let duplicateCount = 0;

  for (const row of rows.slice(firstDataRow)) {
    const name = String(row[dataNameIndex] || "").trim();
    const price = parseMenuPrice(row[dataPriceIndex] || "");
    if (!name || price === null) {
      invalidCount += 1;
      continue;
    }
    const key = normalizedMenuName(name);
    if (seen.has(key)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(key);
    items.push({ name, category: categoryIndex >= 0 ? String(row[categoryIndex] || "").trim() : "", price });
  }

  if (!items.length) throw new Error("No valid menu rows found. Add item name and price columns, or use the CSV template.");
  return { items, invalidCount, duplicateCount };
}

function parseOcrMenuText(text) {
  const hindiDigits = "०१२३४५६७८९";
  const normalized = String(text)
    .replace(/[०-९]/g, (digit) => String(hindiDigits.indexOf(digit)))
    .replace(/\u00a0/g, " ");
  const numberPattern = "(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?";
  const currencyPattern = "(?:₹|rs\\.?|inr)";
  const trailingPrice = new RegExp(`(?:${currencyPattern}\\s*)?(${numberPattern})\\s*(?:${currencyPattern})?\\s*(?:\\/\\-)?\\s*$`, "i");
  const leadingPrice = new RegExp(`^\\s*(?:${currencyPattern}\\s*)?(${numberPattern})\\s*(?:${currencyPattern})?\\s*(?:\\/\\-)?\\s+(.+)$`, "i");
  const items = [];
  let skippedCount = 0;

  for (const rawLine of normalized.split(/\r?\n/)) {
    const line = rawLine.trim().replace(/^[•*▪●]\s*/, "").replace(/^\d{1,3}[.)]\s*/, "");
    if (!line) continue;
    let name = "";
    let price = null;
    const trailingMatch = line.match(trailingPrice);
    if (trailingMatch) {
      price = parseMenuPrice(trailingMatch[1]);
      name = line.slice(0, trailingMatch.index).replace(/[.·•:|—–-]+\s*$/, "").trim();
    } else {
      const leadingMatch = line.match(leadingPrice);
      if (leadingMatch) {
        price = parseMenuPrice(leadingMatch[1]);
        name = leadingMatch[2].trim();
      }
    }
    if (!name || price === null) {
      skippedCount += 1;
      continue;
    }
    items.push({ name, category: "", price });
  }
  return { items, skippedCount };
}

function renderMenuImportPreview(items, notes = []) {
  const seen = new Set();
  menuImportItems = [];
  for (const item of items) {
    const name = String(item.name || "").trim().replace(/\s+/g, " ");
    const key = normalizedMenuName(name);
    if (!name || seen.has(key)) continue;
    seen.add(key);
    const existing = products.find((product) => normalizedMenuName(product.name) === key);
    menuImportItems.push({
      name,
      category: String(item.category || (existing && existing.category) || "Menu").trim(),
      price: item.price,
    });
  }

  if (!menuImportItems.length) {
    elements.menuImportReview.hidden = true;
    elements.menuImportStatus.textContent = "No menu items were found to review.";
    return;
  }

  elements.menuImportRows.innerHTML = menuImportItems.map((item, index) => {
    const existing = products.find((product) => normalizedMenuName(product.name) === normalizedMenuName(item.name));
    const priceValue = item.price == null ? "" : escapeHtml(item.price);
    const action = existing ? "Existing item — update" : "New product";
    return `<div class="menu-import-row" data-import-row="${index}">
      <label class="menu-import-include"><input type="checkbox" data-import-include checked aria-label="Include ${escapeHtml(item.name)}"></label>
      <label class="menu-import-name">Item name<input type="text" maxlength="60" data-import-name value="${escapeHtml(item.name)}"></label>
      <label class="menu-import-category">Category<input type="text" maxlength="40" data-import-category value="${escapeHtml(item.category)}"></label>
      <label class="menu-import-price">Price (₹)<input type="number" min="0" step="0.01" inputmode="decimal" data-import-price value="${priceValue}"></label>
      <span class="menu-import-match" data-import-action>${action}</span>
    </div>`;
  }).join("");
  elements.menuImportSummary.textContent = `${menuImportItems.length} item${menuImportItems.length === 1 ? "" : "s"} ready to review`;
  elements.menuImportReview.hidden = false;
  elements.menuImportError.textContent = "";
  elements.menuImportError.hidden = true;
  elements.menuImportStatus.textContent = notes.length ? notes.join(" ") : "Check every name and price. Matching names update existing products; other rows are added as new products.";
}

function downloadMenuCsvTemplate() {
  const blob = new Blob(["name,category,price\r\nMango Scoop,Ice Cream,50\r\n"], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "raswanti-menu-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

async function prepareMenuPhoto(file) {
  if (typeof createImageBitmap !== "function") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("This browser could not prepare the menu photo for scanning.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("This browser could not resize the menu photo."));
    }, "image/jpeg", 0.92);
  });
}

async function scanMenuPhotos(files) {
  resetMenuImportDialog();
  const photos = files.filter((file) => file.type.startsWith("image/"));
  if (!photos.length) {
    showMenuImportError("Choose a supported menu photo, such as JPG, PNG, or WebP.");
    return;
  }
  if (photos.length > 8) {
    showMenuImportError("Choose up to 8 menu photos at a time.");
    return;
  }

  let worker;
  const scannedItems = [];
  let skippedCount = 0;
  let currentPhoto = 0;
  elements.menuImportProgress.hidden = false;
  elements.menuImportProgressBar.value = 0;
  elements.menuImportStatus.textContent = "Loading the offline English and Hindi text recognizer…";
  try {
    if (!window.Tesseract || typeof window.Tesseract.createWorker !== "function") {
      throw new Error("The local OCR runtime did not load. Reload the app and try again.");
    }
    worker = await window.Tesseract.createWorker(["eng", "hin"], 1, {
      workerPath: new URL("assets/ocr/worker.min.js", location.href).href,
      corePath: new URL("assets/ocr/core/", location.href).href,
      langPath: new URL("assets/ocr/lang-data", location.href).href,
      gzip: true,
      logger: (progress) => {
        const label = `Photo ${currentPhoto + 1} of ${photos.length}`;
        if (progress.status === "recognizing text") {
          const amount = Math.max(0, Math.min(1, Number(progress.progress) || 0));
          elements.menuImportStatus.textContent = `${label}: recognizing menu text (${Math.round(amount * 100)}%)`;
          elements.menuImportProgressBar.value = (currentPhoto + amount) / photos.length;
          elements.menuImportProgressText.textContent = elements.menuImportStatus.textContent;
        } else {
          elements.menuImportStatus.textContent = `Preparing offline text recognition: ${progress.status || "loading"}`;
          elements.menuImportProgressText.textContent = elements.menuImportStatus.textContent;
        }
      },
    });
    for (let index = 0; index < photos.length; index += 1) {
      currentPhoto = index;
      const image = await prepareMenuPhoto(photos[index]);
      const result = await worker.recognize(image);
      const parsed = parseOcrMenuText(result.data.text);
      scannedItems.push(...parsed.items);
      skippedCount += parsed.skippedCount;
      elements.menuImportProgressBar.value = (index + 1) / photos.length;
    }
    const notes = [`Read ${scannedItems.length} possible menu item${scannedItems.length === 1 ? "" : "s"}.`];
    if (skippedCount) notes.push(`${skippedCount} line${skippedCount === 1 ? "" : "s"} without a clear name and price were skipped.`);
    renderMenuImportPreview(scannedItems, notes);
  } catch (error) {
    const detail = typeof error === "string" ? error : error && error.message;
    showMenuImportError(detail || "The offline OCR engine could not scan this photo. Try a clear JPG, PNG, or WebP image.", error);
  } finally {
    if (worker) await worker.terminate();
    elements.menuImportProgress.hidden = true;
  }
}

async function loadMenuCsv(file) {
  resetMenuImportDialog();
  try {
    const result = parseMenuCsv(await file.text());
    const notes = [`Found ${result.items.length} valid menu item${result.items.length === 1 ? "" : "s"}.`];
    if (result.invalidCount) notes.push(`${result.invalidCount} row${result.invalidCount === 1 ? "" : "s"} with a missing name or invalid price were skipped.`);
    if (result.duplicateCount) notes.push(`${result.duplicateCount} duplicate row${result.duplicateCount === 1 ? "" : "s"} were skipped.`);
    renderMenuImportPreview(result.items, notes);
  } catch (error) {
    showMenuImportError(error && error.message ? error.message : "The CSV file could not be read.", error);
  }
}

function importMenuProducts() {
  const rows = [...elements.menuImportRows.querySelectorAll(".menu-import-row[data-import-row]")];
  const selected = rows.filter((row) => row.querySelector("[data-import-include]").checked);
  if (!selected.length) {
    showMenuImportError("Select at least one menu item to import.");
    return;
  }

  const imported = [];
  const seen = new Set();
  for (const row of selected) {
    const name = row.querySelector("[data-import-name]").value.trim().replace(/\s+/g, " ");
    const category = row.querySelector("[data-import-category]").value.trim();
    const priceText = row.querySelector("[data-import-price]").value.trim();
    const price = priceText ? Number(priceText) : NaN;
    if (!name || !category || !Number.isFinite(price) || price < 0) {
      showMenuImportError("Each selected item needs a name, category, and valid non-negative price.");
      return;
    }
    const key = normalizedMenuName(name);
    if (seen.has(key)) {
      showMenuImportError(`“${name}” appears more than once. Edit or deselect the duplicate before importing.`);
      return;
    }
    seen.add(key);
    imported.push({ name, category, price });
  }

  const nextProducts = [...products];
  let addedCount = 0;
  let updatedCount = 0;
  for (const item of imported) {
    const index = nextProducts.findIndex((product) => normalizedMenuName(product.name) === normalizedMenuName(item.name));
    if (index >= 0) {
      const existing = nextProducts[index];
      nextProducts[index] = { ...existing, ...item };
      if (cart.has(existing.id)) cart.set(existing.id, { ...nextProducts[index], quantity: cart.get(existing.id).quantity });
      updatedCount += 1;
    } else {
      const id = `product-${globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${addedCount}`}`;
      nextProducts.push({ id, ...item });
      addedCount += 1;
    }
  }
  if (!save(STORAGE_KEYS.products, nextProducts)) return;
  products = nextProducts;
  elements.menuImportDialog.close();
  renderAll();
  if (elements.runningOrderDialog.open) renderOrderProducts();
  notify(`Menu imported: ${addedCount} new, ${updatedCount} updated.`);
}

function getAmounts() {
  const subtotal = roundMoney([...cart.values()].reduce((sum, item) => sum + item.price * item.quantity, 0));
  const discount = roundMoney(Math.min(Math.max(Number(elements.discount.value) || 0, 0), subtotal));
  const tax = roundMoney((subtotal - discount) * taxRate / 100);
  const total = roundMoney(subtotal - discount + tax);
  return { subtotal, discount, tax, total };
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category).filter(Boolean))];
  if (!categories.includes(activeCategory)) activeCategory = "All";
  elements.categoryList.innerHTML = categories.map((category) => `
    <button class="category-button ${category === activeCategory ? "active" : ""}" type="button" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>
  `).join("");
}

function renderProducts() {
  const query = $("#productSearch").value.trim().toLocaleLowerCase();
  const matches = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    return matchesCategory && `${product.name} ${product.category}`.toLocaleLowerCase().includes(query);
  });
  elements.productGrid.innerHTML = matches.map((product) => {
    const icon = categoryIcons[String(product.category).toLocaleLowerCase()] || "🍽️";
    return `<button class="product-card" type="button" data-add-product="${escapeHtml(product.id)}" aria-label="Add ${escapeHtml(product.name)}, ${money(product.price)}">
      <span class="product-icon" aria-hidden="true">${icon}</span>
      <span class="product-card-name">${escapeHtml(product.name)}</span>
      <span class="product-card-bottom"><span class="product-card-category">${escapeHtml(product.category)}</span><span class="product-card-price">${money(product.price)}</span></span>
    </button>`;
  }).join("");
  elements.emptyProducts.hidden = matches.length > 0;
}

function renderCart() {
  elements.cartItems.innerHTML = [...cart.values()].map((item) => `
    <div class="cart-item">
      <div><div class="cart-item-name">${escapeHtml(item.name)}</div><div class="cart-item-price">${money(item.price)} each · ${money(item.price * item.quantity)}</div></div>
      <div class="quantity-controls" aria-label="${escapeHtml(item.name)} quantity">
        <button type="button" data-cart-action="decrease" data-cart-id="${escapeHtml(item.id)}" aria-label="Decrease ${escapeHtml(item.name)}">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-cart-action="increase" data-cart-id="${escapeHtml(item.id)}" aria-label="Increase ${escapeHtml(item.name)}">+</button>
      </div>
    </div>
  `).join("");
  elements.emptyCart.hidden = cart.size > 0;
  const { subtotal, discount, tax, total } = getAmounts();
  if (Number(elements.discount.value) > subtotal) elements.discount.value = subtotal.toFixed(2);
  elements.subtotal.textContent = money(subtotal);
  elements.taxAmount.textContent = money(tax);
  elements.total.textContent = money(total);
  elements.checkoutTotal.textContent = money(total);
  elements.checkoutButton.disabled = cart.size === 0 || total <= 0;
  if (discount === 0 && Number(elements.discount.value) < 0) elements.discount.value = "0";
}

function renderProductRows() {
  const sortedProducts = [...products].sort((a, b) => a.name.localeCompare(b.name));
  elements.productRows.innerHTML = sortedProducts.map((product) => `
    <tr>
      <td><strong>${escapeHtml(product.name)}</strong></td>
      <td>${escapeHtml(product.category)}</td>
      <td class="align-right"><strong>${money(product.price)}</strong></td>
      <td><div class="row-actions">
        <button class="small-action" type="button" data-edit-product="${escapeHtml(product.id)}">Edit</button>
        <button class="small-action" type="button" data-delete-product="${escapeHtml(product.id)}">Delete</button>
      </div></td>
    </tr>
  `).join("");
  elements.emptyProductRows.hidden = sortedProducts.length > 0;
}

function renderBills() {
  const query = elements.billSearch.value.trim().toLocaleLowerCase();
  const typeFilter = $("#billOrderTypeFilter").value || "all";
  const matches = [...bills].reverse().filter((bill) =>
    `${bill.invoiceNumber} ${bill.customer || ""} ${bill.paymentMethod} ${window.RaswantiOrderReporting.getOrderTypeLabel(window.RaswantiOrderReporting.getOrderType(bill))}`
      .toLocaleLowerCase().includes(query) &&
    (typeFilter === "all" || window.RaswantiOrderReporting.getOrderType(bill) === typeFilter),
  );
  elements.billRows.innerHTML = matches.map((bill) => `
    <tr>
      <td><strong>${escapeHtml(bill.invoiceNumber)}</strong></td>
      <td>${escapeHtml(new Date(bill.createdAt).toLocaleString("en-IN"))}</td>
      <td><span class="order-mode-pill">${escapeHtml(window.RaswantiOrderReporting.getOrderTypeLabel(window.RaswantiOrderReporting.getOrderType(bill)))}</span></td>
      <td>${escapeHtml(bill.customer || "Walk-in")}</td>
      <td>${escapeHtml(bill.paymentMethod)}</td>
      <td class="align-right"><strong>${money(bill.total)}</strong></td>
      <td><div class="row-actions"><button class="small-action" type="button" data-view-bill="${escapeHtml(bill.id)}">View</button><button class="small-action delete-bill-action" type="button" data-delete-bill="${escapeHtml(bill.id)}" aria-label="Delete bill ${escapeHtml(bill.invoiceNumber)}">Delete</button></div></td>
    </tr>
  `).join("");
  elements.emptyBills.hidden = matches.length > 0;
  renderOrderTypeSummary();
}

function renderOrderTypeSummary() {
  const summary = window.RaswantiOrderReporting.summarizeBillsByOrderType(bills);
  const types = ["dine-in", "takeaway", "delivery", "counter", "unrecorded"];
  $("#orderTypeRows").innerHTML = types.map((type) => {
    const totals = summary[type];
    if (!totals.orders) return "";
    return `<tr>
      <td><span class="order-mode-pill">${escapeHtml(window.RaswantiOrderReporting.getOrderTypeLabel(type))}</span></td>
      <td>${totals.orders}</td>
      <td>${totals.items}</td>
      <td class="align-right"><strong>${money(totals.sales)}</strong></td>
    </tr>`;
  }).join("") || `<tr><td colspan="4" class="no-data">No completed bills yet.</td></tr>`;
}

function deleteBill(billId) {
  const bill = bills.find((entry) => entry && entry.id === billId);
  if (!bill) {
    notify("That bill could not be found.");
    return;
  }
  if (!window.confirm(`Permanently delete bill ${bill.invoiceNumber}? This also removes it from reports and cannot be undone.`)) return;
  const nextBills = bills.filter((entry) => !entry || entry.id !== billId);
  if (!save(STORAGE_KEYS.bills, nextBills)) return;
  bills = nextBills;
  renderAll();
  notify(`Bill ${bill.invoiceNumber} deleted.`);
}

function renderOrderCustomers() {
  const selectedCustomer = $("#orderCustomerSelect").value;
  const savedCustomers = customers.filter((customer) =>
    customer && typeof customer === "object" && customer.id && customer.phone);
  const savedNames = new Set(savedCustomers.map((customer) => String(customer.name || "")));
  const legacyNames = [...new Set([
    ...bills.map((bill) => bill.customer),
    ...runningOrders.map((order) => order && order.customer),
  ])].filter((name) => typeof name === "string" && name && name !== "Walk-in" && !savedNames.has(name));
  const options = [
    '<option value="">Select Customer</option>',
    '<option value="Walk-in">Walk-in</option>',
    ...savedCustomers.map((customer) => `<option value="${escapeHtml(customer.id)}">${escapeHtml(customer.name || customer.phone)} · +91 ${escapeHtml(customer.phone)}</option>`),
    ...legacyNames.map((name) => `<option value="legacy:${escapeHtml(name)}">${escapeHtml(name)}</option>`),
  ];
  $("#orderCustomerSelect").innerHTML = options.join("");
  $("#orderCustomerSelect").value = selectedCustomer;
}

function normalizeCustomerPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.length === 10 ? digits : "";
}

function openCustomerDialog() {
  const selectedId = $("#orderCustomerSelect").value;
  const selectedCustomer = customers.find((customer) => customer && customer.id === selectedId);
  elements.customerForm.dataset.customerId = selectedCustomer ? selectedCustomer.id : "";
  $("#customerDialogTitle").textContent = selectedCustomer ? "Edit customer" : "Add customer";
  elements.customerPhone.value = selectedCustomer ? `+91 ${selectedCustomer.phone}` : "";
  elements.customerName.value = selectedCustomer ? selectedCustomer.name || "" : "";
  elements.customerLoyaltyDiscount.value = String(selectedCustomer ? Number(selectedCustomer.loyaltyDiscountPercent) || 0 : 0);
  $("#updateCustomerDetails").checked = true;
  elements.customerError.hidden = true;
  elements.customerDialog.showModal();
  elements.customerPhone.focus();
}

function saveCustomer(event) {
  event.preventDefault();
  const phone = normalizeCustomerPhone(elements.customerPhone.value);
  const name = elements.customerName.value.trim();
  const loyaltyDiscountPercent = Number(elements.customerLoyaltyDiscount.value);
  if (!phone) {
    elements.customerError.textContent = "Enter a valid 10-digit mobile number. +91 and a leading 0 are accepted.";
    elements.customerError.hidden = false;
    return;
  }
  if (!Number.isFinite(loyaltyDiscountPercent) || loyaltyDiscountPercent < 0 || loyaltyDiscountPercent > 100) {
    elements.customerError.textContent = "Enter a loyalty discount from 0 to 100 percent.";
    elements.customerError.hidden = false;
    return;
  }

  const editingId = elements.customerForm.dataset.customerId;
  const editingIndex = customers.findIndex((customer) => customer && customer.id === editingId);
  const phoneIndex = customers.findIndex((customer) => customer && normalizeCustomerPhone(customer.phone) === phone);
  if (editingIndex !== -1 && phoneIndex !== -1 && phoneIndex !== editingIndex) {
    elements.customerError.textContent = "That phone number belongs to another customer.";
    elements.customerError.hidden = false;
    return;
  }
  if (phoneIndex !== -1 && phoneIndex !== editingIndex && !$("#updateCustomerDetails").checked) {
    elements.customerError.textContent = "This phone number is already saved. Enable customer detail updates or use another number.";
    elements.customerError.hidden = false;
    return;
  }
  if (editingIndex !== -1 && !$("#updateCustomerDetails").checked) {
    elements.customerError.textContent = "Enable customer detail updates to save changes.";
    elements.customerError.hidden = false;
    return;
  }

  const existingIndex = editingIndex !== -1 ? editingIndex : phoneIndex;
  const existing = existingIndex !== -1 ? customers[existingIndex] : null;
  const customer = {
    id: existing ? existing.id : `customer-${globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
    name: name || `Customer ${phone.slice(-4)}`,
    phone,
    loyaltyDiscountPercent,
  };
  const next = existingIndex === -1
    ? [...customers, customer]
    : customers.map((entry, index) => index === existingIndex ? customer : entry);
  if (!save(STORAGE_KEYS.customers, next)) return;
  customers = next;
  renderOrderCustomers();
  $("#orderCustomerSelect").value = customer.id;
  activeCustomerLoyaltyPercent = loyaltyDiscountPercent;
  elements.customerDialog.close();
  renderOrderItems();
  notify(existing ? "Customer details updated." : "Customer added.");
}

function renderAll() {
  renderCategories();
  renderProducts();
  renderCart();
  renderProductRows();
  renderBills();
  renderOrderCustomers();
  renderDashboard();
  renderIncomingQrOrders();
}

function renderDashboard() {
  const today = localDateKey(new Date());
  const todaysBills = bills.filter((bill) => {
    const date = new Date(bill.createdAt);
    return !Number.isNaN(date.getTime()) && localDateKey(date) === today;
  });
  const todaysSales = todaysBills.reduce((sum, bill) => sum + Number(bill.total || 0), 0);
  const average = todaysBills.length ? todaysSales / todaysBills.length : 0;
  $("#todayOrders").textContent = String(todaysBills.length);
  $("#todaySales").textContent = money(todaysSales);
  $("#runningOrders").textContent = String(runningOrders.length);
  $("#toCollect").textContent = money(runningOrders.reduce((sum, order) => sum + runningOrderTotal(order), 0));
  $("#averageOrder").textContent = money(average);

  const sold = new Map();
  for (const bill of bills) {
    for (const item of bill.items || []) {
      const current = sold.get(item.name) || { quantity: 0, revenue: 0 };
      current.quantity += Number(item.quantity || 0);
      current.revenue += Number(item.amount != null ? item.amount : item.price * item.quantity) || 0;
      sold.set(item.name, current);
    }
  }
  const topItems = [...sold.entries()].sort((a, b) => b[1].quantity - a[1].quantity).slice(0, 5);
  $("#topItems").innerHTML = topItems.length
    ? topItems.map(([name, totals]) => `<div class="top-item-row"><strong>${escapeHtml(name)}</strong><span>${totals.quantity}</span><span>${money(totals.revenue)}</span></div>`).join("")
    : `<p class="no-data">No Data Available</p>`;

  const period = $("#salesPeriod").value || "7";
  let chartPoints;
  if (period === "today") {
    chartPoints = Array.from({ length: 6 }, (_, index) => {
      const startHour = index * 4;
      const orders = todaysBills.filter((bill) => new Date(bill.createdAt).getHours() >= startHour && new Date(bill.createdAt).getHours() < startHour + 4);
      const sales = orders.reduce((sum, bill) => sum + Number(bill.total || 0), 0);
      return { label: `${String(startHour).padStart(2, "0")}`, sales, orders: orders.length, average: orders.length ? sales / orders.length : 0 };
    });
  } else {
    const dayCount = period === "30" ? 30 : 7;
    chartPoints = Array.from({ length: dayCount }, (_, index) => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      date.setDate(date.getDate() - (dayCount - index - 1));
      const key = localDateKey(date);
      const dayBills = bills.filter((bill) => {
        const billDate = new Date(bill.createdAt);
        return !Number.isNaN(billDate.getTime()) && localDateKey(billDate) === key;
      });
      const sales = dayBills.reduce((sum, bill) => sum + Number(bill.total || 0), 0);
      const label = dayCount === 7
        ? date.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 3)
        : (index % 5 === 0 || index === dayCount - 1 ? String(date.getDate()) : "");
      return { label, sales, orders: dayBills.length, average: dayBills.length ? sales / dayBills.length : 0 };
    });
  }
  const values = chartPoints.map((point) => point[activeDashboardMetric]);
  const max = Math.max(...values, 1);
  const axisMax = Math.max(5, Math.ceil(max / 5) * 5);
  const axis = Array.from({ length: 6 }, (_, index) => axisMax * (5 - index) / 5);
  const axisCurrency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
  $("#chartAxis").innerHTML = axis.map((value) => `<span>${activeDashboardMetric === "orders" ? Math.round(value) : axisCurrency.format(value)}</span>`).join("");
  $("#salesChart").innerHTML = chartPoints.map((point) => `
    <div class="chart-day"><i style="height:${Math.max(2, Math.round(point[activeDashboardMetric] / axisMax * 250))}px"></i><span>${escapeHtml(point.label)}</span></div>
  `).join("");
}

function getOrderSubtotal(items) {
  const validItems = Array.isArray(items) ? items.filter((item) =>
    item && typeof item === "object" &&
    Number.isFinite(Number(item.price)) && Number(item.price) >= 0 &&
    Number.isFinite(Number(item.quantity)) && Number(item.quantity) > 0) : [];
  return roundMoney(validItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0));
}

function getOrderAmounts(items, rate = taxRate, discount = 0, serviceCharge = 0, loyaltyDiscountPercent = 0) {
  const subtotal = getOrderSubtotal(items);
  const manualDiscount = roundMoney(Math.min(Math.max(Number(discount) || 0, 0), subtotal));
  const loyaltyRate = Number.isFinite(Number(loyaltyDiscountPercent))
    ? Math.min(Math.max(Number(loyaltyDiscountPercent), 0), 100)
    : 0;
  const loyaltyDiscount = roundMoney(Math.min((subtotal - manualDiscount) * loyaltyRate / 100, subtotal - manualDiscount));
  const appliedDiscount = roundMoney(manualDiscount + loyaltyDiscount);
  const appliedRate = Number.isFinite(Number(rate)) ? Math.min(Math.max(Number(rate), 0), 28) : 0;
  const tax = roundMoney((subtotal - appliedDiscount) * appliedRate / 100);
  const appliedServiceCharge = roundMoney(Math.max(Number(serviceCharge) || 0, 0));
  return {
    subtotal,
    discount: appliedDiscount,
    manualDiscount,
    loyaltyDiscount,
    tax,
    serviceCharge: appliedServiceCharge,
    total: roundMoney(subtotal - appliedDiscount + tax + appliedServiceCharge),
  };
}

function getOrderTotal(items, rate = taxRate, discount = 0, serviceCharge = 0, loyaltyDiscountPercent = 0) {
  return getOrderAmounts(items, rate, discount, serviceCharge, loyaltyDiscountPercent).total;
}

function runningOrderTotal(order) {
  if (!order || typeof order !== "object") return 0;
  if (order.total != null && Number.isFinite(Number(order.total))) return roundMoney(Number(order.total));
  return getOrderTotal(order.items, order.taxRate ?? taxRate, order.discount || 0, order.serviceCharge || 0, order.loyaltyDiscountPercent || 0);
}

function renderRunningOrders() {
  const matches = runningOrders.filter((order) => activeRunningFilter === "all" || (order && order.mode === activeRunningFilter));
  elements.runningOrdersGrid.innerHTML = matches.map((order) => {
    const savedOrder = order && typeof order === "object" ? order : {};
    const savedItems = Array.isArray(savedOrder.items) ? savedOrder.items : [];
    const items = savedItems.filter((item) =>
      item && typeof item === "object" &&
      Number.isFinite(Number(item.price)) && Number(item.price) >= 0 &&
      Number.isFinite(Number(item.quantity)) && Number(item.quantity) > 0);
    const incomplete = !savedOrder.id || !Array.isArray(savedOrder.items) || items.length !== savedItems.length;
    const total = runningOrderTotal(savedOrder);
    const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const orderLabel = savedOrder.table ? `Table ${savedOrder.table}` : `#${savedOrder.number || "?"}`;
    return `
      <article class="running-order-card">
        <div class="running-order-card-head">
          <div><span class="order-number">${escapeHtml(orderLabel)}</span><small>${escapeHtml(savedOrder.modeLabel || savedOrder.mode || "Unknown order type")}</small></div>
          <strong>${money(total)}</strong>
        </div>
        <div class="running-order-items">${items.map((item) => `<div><span>${escapeHtml(item.name || "Item")} × ${Number(item.quantity) || 0}</span><strong>${money(Number(item.price) * Number(item.quantity))}</strong></div>`).join("")}</div>
        <div class="running-order-card-foot"><span>${itemCount} item${itemCount === 1 ? "" : "s"}</span>${incomplete ? "<span>Saved order data is incomplete. Export a backup before editing.</span>" : `<div><button class="small-action" type="button" data-edit-running-order="${escapeHtml(savedOrder.id)}">Edit</button><button class="small-action close-order" type="button" data-close-running-order="${escapeHtml(savedOrder.id)}">Close</button></div>`}</div>
      </article>`;
  }).join("");
  elements.emptyRunningOrders.hidden = matches.length > 0;
  $("#runningOrders").textContent = String(runningOrders.length);
  $("#toCollect").textContent = money(runningOrders.reduce((sum, order) => sum + runningOrderTotal(order), 0));
}

function renderOrderProducts() {
  const categorySelect = elements.orderItemCategory;
  const selectedCategory = categorySelect.value;
  const categories = [...new Set(products.map((product) => String(product.category || "Other").trim() || "Other"))]
    .sort((left, right) => left.localeCompare(right));
  categorySelect.innerHTML = `<option value="">All categories</option>${categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("")}`;
  categorySelect.value = categories.includes(selectedCategory) ? selectedCategory : "";
  const category = categorySelect.value;
  const query = ($("#orderItemSearch").value || "").trim().toLocaleLowerCase();
  const matches = products.filter((product) => {
    const productCategory = String(product.category || "Other").trim() || "Other";
    return (!category || productCategory === category) &&
      `${product.name} ${productCategory}`.toLocaleLowerCase().includes(query);
  });
  elements.orderProducts.innerHTML = matches.length ? matches.map((product) => `
    <button class="order-product-card" type="button" data-order-add-product="${escapeHtml(product.id)}">
      <span class="order-product-icon">${categoryIcons[(product.category || "").toLocaleLowerCase()] || "🍽"}</span>
      <strong>${escapeHtml(product.name)}</strong>
      <span>${money(product.price)}</span>
    </button>`).join("") : `<p class="order-products-empty" role="status">No items match. Clear the search or choose another category.</p>`;
}

function renderTableControls(selectedTable = "") {
  const selectedNumber = Number(selectedTable);
  const selected = tableNumbers.includes(selectedNumber) ? String(selectedNumber) : "";
  elements.tableRail.innerHTML = `
    <span class="rail-label">TABLES</span>
    ${tableNumbers.map((number) => `
      <button class="table-button ${selected === String(number) ? "active" : ""}" type="button" data-order-table="${number}">
        <strong>#${number}</strong><span class="table-amount">${money(runningOrders.filter((order) => order && Number(order.table) === number).reduce((sum, order) => sum + runningOrderTotal(order), 0))}</span><small>× CLOSE</small>
      </button>`).join("")}
    <button class="table-add" type="button" id="addTableButton" aria-label="Add table">＋</button>`;
  elements.orderTableSelect.innerHTML = `<option value="">Select Table</option>${tableNumbers.map((number) => `<option value="${number}">Table ${number}</option>`).join("")}`;
  elements.orderTableSelect.value = selected;
}

async function qrApiRequest(path, options) {
  const origin = IS_LOCAL_PREVIEW ? window.location.origin : QR_API_ORIGIN;
  const response = await fetch(new URL(path, `${origin}/`), options);
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`The QR service returned an invalid response (${response.status}).`);
  }
  if (!response.ok) throw new Error(result.error || "The QR ordering request failed.");
  return result;
}

function queueQrConfigSync() {
  clearTimeout(qrConfigSyncTimer);
  qrConfigSyncTimer = setTimeout(() => void syncQrConfig(), 150);
}

async function syncQrConfig() {
  try {
    const config = {
      tables: getQrTableNumbers().map((number) => ({ number, token: ensureTableQrToken(number) })),
      products: products.map(({ id, name, category, price }) => ({ id, name, category, price })),
      taxRate,
    };
    const result = await qrApiRequest("/api/qr/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (IS_LOCAL_PREVIEW) {
      const previewInfo = await qrApiRequest("/api/qr/preview-info");
      const isLoopback = ["localhost", "127.0.0.1"].includes(window.location.hostname);
      localQrBaseUrl = isLoopback ? previewInfo.networkUrl || window.location.origin : window.location.origin;
      $("#qrPreviewStatus").textContent = `${result.tables} local table QR codes are ready. ${localQrBaseUrl ? `Phone preview: ${localQrBaseUrl}` : "Orders stay on this local preview server."}`;
    } else {
      if (!Array.isArray(result.tables)) throw new Error("The hosted QR service returned an invalid table list.");
      tableQrTokens = Object.fromEntries(result.tables.map((table) => [table.number, table.token]));
      localStorage.setItem(TABLE_QR_TOKENS_KEY, JSON.stringify(tableQrTokens));
      localQrBaseUrl = QR_API_ORIGIN;
      $("#qrPreviewStatus").textContent = `${result.tables.length} hosted table QR codes are ready. Keep the staff app online to receive orders.`;
    }
    $("#qrPreviewStatus").classList.remove("is-error");
    void renderTableQrCodes();
  } catch (error) {
    console.error("Could not sync QR tables with the order service.", error);
    $("#qrPreviewStatus").textContent = error && error.message
      ? error.message
      : "Could not connect to the QR order service.";
    $("#qrPreviewStatus").classList.add("is-error");
  }
}

function renderTableQrCodes() {
  const container = $("#qrTableCodes");
  if (!container) return;
  if (!window.RaswantiQRCode) {
    $("#qrPreviewStatus").textContent = "QR code generator did not load. Refresh the app and try again.";
    $("#qrPreviewStatus").classList.add("is-error");
    return;
  }
  const qrTableNumbers = getQrTableNumbers();
  container.innerHTML = qrTableNumbers.map((number) => {
    const token = ensureTableQrToken(number);
    const target = new URL("./order.html", localQrBaseUrl || window.location.href);
    target.searchParams.set("token", token);
    return `<article class="qr-table-code">
      <strong>Table ${number}</strong>
      <canvas data-qr-table="${number}" aria-label="QR code for Table ${number}"></canvas>
      <a href="${escapeHtml(target.toString())}" target="_blank" rel="noopener">Open test menu</a>
    </article>`;
  }).join("");
  for (const number of qrTableNumbers) {
    const token = tableQrTokens[number];
    const target = new URL("./order.html", localQrBaseUrl || window.location.href);
    target.searchParams.set("token", token);
    const canvas = container.querySelector(`[data-qr-table="${number}"]`);
    void window.RaswantiQRCode.toCanvas(canvas, target.toString(), {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 160,
    }).catch((error) => {
      console.error(`Could not render the QR code for Table ${number}.`, error);
      $("#qrPreviewStatus").textContent = `Could not render the QR code for Table ${number}.`;
      $("#qrPreviewStatus").classList.add("is-error");
    });
  }
}

function printTableQrCodes() {
  const target = new URL("./print-qrs.html", window.location.href);
  if (localQrBaseUrl) target.searchParams.set("base", localQrBaseUrl);
  target.searchParams.set("tables", JSON.stringify(getQrTableNumbers().map((number) => ({
    number,
    token: ensureTableQrToken(number),
  }))));
  const printWindow = window.open(target.toString(), "_blank", "noopener");
  if (!printWindow) notify("Allow pop-ups to open the printable table QR sheet.");
}

function renderQrOrderAlertControls() {
  const toggle = $("#qrOrderSoundToggle");
  const test = $("#qrOrderSoundTest");
  if (!toggle || !test) return;
  toggle.textContent = qrOrderAlertsEnabled ? "Turn sound alerts off" : "Enable sound alerts";
  toggle.setAttribute("aria-pressed", String(qrOrderAlertsEnabled));
  test.disabled = !qrOrderAlertsEnabled;
}

async function playQrOrderAlert() {
  if (!qrOrderAlertsEnabled || !qrOrderAudioContext) return false;
  try {
    if (qrOrderAudioContext.state !== "running") await qrOrderAudioContext.resume();
    if (qrOrderAudioContext.state !== "running") throw new Error("Audio is paused by the browser.");

    const notes = [880, 1174, 880, 1174, 880, 1174];
    const startTime = qrOrderAudioContext.currentTime + 0.03;
    notes.forEach((frequency, index) => {
      const start = startTime + index * 0.34;
      const oscillator = qrOrderAudioContext.createOscillator();
      const volume = qrOrderAudioContext.createGain();
      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(frequency, start);
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.78, start + 0.02);
      volume.gain.setValueAtTime(0.78, start + 0.18);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
      oscillator.connect(volume);
      volume.connect(qrOrderAudioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.27);
    });
    if (typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate([240, 100, 240, 100, 420]);
      } catch (error) {
        console.warn("Could not vibrate for the QR order alert.", error);
      }
    }
    return true;
  } catch (error) {
    console.error("Could not play the QR order alert sound.", error);
    qrOrderAlertsEnabled = false;
    renderQrOrderAlertControls();
    $("#qrOrderSoundStatus").textContent = "Sound could not play. Tap Enable sound alerts again and check this device's volume.";
    return false;
  }
}

async function toggleQrOrderAlerts() {
  if (qrOrderAlertsEnabled) {
    qrOrderAlertsEnabled = false;
    renderQrOrderAlertControls();
    $("#qrOrderSoundStatus").textContent = "Sound alerts are off on this staff device.";
    if (typeof navigator.vibrate === "function") navigator.vibrate(0);
    return;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    $("#qrOrderSoundStatus").textContent = "This browser does not support sound alerts. Use the Android app or a current browser.";
    return;
  }
  try {
    if (!qrOrderAudioContext) qrOrderAudioContext = new AudioContextConstructor();
    if (qrOrderAudioContext.state !== "running") await qrOrderAudioContext.resume();
    if (qrOrderAudioContext.state !== "running") throw new Error("The browser kept audio paused.");
    qrOrderAlertsEnabled = true;
    renderQrOrderAlertControls();
    const played = await playQrOrderAlert();
    if (played) $("#qrOrderSoundStatus").textContent = "Sound alerts are on. Test the chime and raise device media volume before service.";
  } catch (error) {
    console.error("Could not enable QR order sound alerts.", error);
    qrOrderAlertsEnabled = false;
    renderQrOrderAlertControls();
    $("#qrOrderSoundStatus").textContent = "Could not enable sound. Check browser audio permissions and device volume, then try again.";
  }
}

async function testQrOrderAlert() {
  const played = await playQrOrderAlert();
  if (played) $("#qrOrderSoundStatus").textContent = "Test chime played. Raise device media volume if it is not loud enough.";
}

function renderIncomingQrOrders() {
  const panel = $("#qrIncomingPanel");
  if (!panel) return;
  panel.hidden = false;
  $("#qrIncomingCount").textContent = String(incomingQrOrders.length);
  $("#qrIncomingStatus").textContent = incomingQrOrders.length
    ? `${incomingQrOrders.length} order${incomingQrOrders.length === 1 ? "" : "s"} waiting for staff review.`
    : "No new table orders.";
  if (incomingQrOrders.length) $("#qrIncomingStatus").classList.remove("is-error");
  $("#qrIncomingOrders").innerHTML = incomingQrOrders.map((order) => `
    <article class="qr-incoming-card">
      <div class="qr-incoming-card-head"><strong>Table ${Number(order.table)} · Order #${Number(order.number)}</strong><time>${escapeHtml(new Date(order.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }))}</time></div>
      <p>${escapeHtml(order.customer || "Guest")} · ${money(order.total)}</p>
      <ul>${order.items.map((item) => `<li>${escapeHtml(item.name)} × ${Number(item.quantity)}</li>`).join("")}</ul>
      ${order.note ? `<p><strong>Note:</strong> ${escapeHtml(order.note)}</p>` : ""}
      <div class="qr-incoming-actions">
        <button class="button button-primary" type="button" data-qr-order-accept="${escapeHtml(order.id)}">Accept &amp; review</button>
        <button class="button button-outline" type="button" data-qr-order-reject="${escapeHtml(order.id)}">Reject</button>
      </div>
    </article>`).join("");
}

async function refreshQrOrders() {
  try {
    const result = await qrApiRequest("/api/qr/orders");
    const orders = Array.isArray(result.orders) ? result.orders : [];
    const newOrders = hasFetchedIncomingQrOrders
      ? orders.filter((order) => !seenIncomingQrOrderIds.has(order.id))
      : [];
    orders.forEach((order) => seenIncomingQrOrderIds.add(order.id));
    hasFetchedIncomingQrOrders = true;
    incomingQrOrders = orders;
    if (newOrders.length) {
      if (qrOrderAlertsEnabled) {
        $("#qrOrderSoundStatus").textContent = `Alerting for ${newOrders.length} new QR order${newOrders.length === 1 ? "" : "s"}.`;
        void playQrOrderAlert();
      } else $("#qrOrderSoundStatus").textContent = `${newOrders.length} new QR order${newOrders.length === 1 ? "" : "s"} received. Enable sound alerts on this staff device.`;
    }
    renderIncomingQrOrders();
  } catch (error) {
    $("#qrIncomingStatus").textContent = error && error.message
      ? error.message
      : "The local QR order server is unavailable.";
    $("#qrIncomingStatus").classList.add("is-error");
  }
}

function mergeQrOrderIntoRunningOrders(qrOrder) {
  const tableNumber = Number(qrOrder.table);
  if (Number.isSafeInteger(tableNumber) && tableNumber > 0 && !tableNumbers.includes(tableNumber)) {
    const previousTables = tableNumbers;
    tableNumbers = [...new Set([...tableNumbers, tableNumber])].sort((left, right) => left - right);
    if (!save(STORAGE_KEYS.tables, tableNumbers)) {
      tableNumbers = previousTables;
      return null;
    }
  }
  const tableOrders = getOrdersForTable(qrOrder.table);
  const alreadyAdded = runningOrders.find((entry) =>
    entry && Array.isArray(entry.qrOrderIds) && entry.qrOrderIds.includes(qrOrder.id));
  if (alreadyAdded) return alreadyAdded;

  const primary = tableOrders[0] || {};
  const itemsById = new Map();
  for (const item of [...tableOrders.flatMap((entry) => entry.items || []), ...qrOrder.items]) {
    const key = String(item.id || item.name);
    const current = itemsById.get(key);
    itemsById.set(key, current
      ? { ...current, quantity: Number(current.quantity) + Number(item.quantity) }
      : { ...item, id: key });
  }
  const items = [...itemsById.values()];
  const appliedTaxRate = Number.isFinite(Number(primary.taxRate)) ? Number(primary.taxRate) : Number(qrOrder.taxRate) || taxRate;
  const discount = Number(primary.discount) || 0;
  const serviceCharge = Number(primary.serviceCharge) || 0;
  const loyaltyDiscountPercent = Number(primary.loyaltyDiscountPercent) || 0;
  const amounts = getOrderAmounts(items, appliedTaxRate, discount, serviceCharge, loyaltyDiscountPercent);
  const existingQrIds = tableOrders.flatMap((entry) => Array.isArray(entry.qrOrderIds) ? entry.qrOrderIds : []);
  const merged = {
    ...primary,
    id: primary.id || (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`),
    number: primary.number || runningOrders.reduce((highest, entry) => Math.max(highest, Number(entry.number) || 0), 0) + 1,
    createdAt: primary.createdAt || qrOrder.createdAt,
    mode: "dine-in",
    modeLabel: "Dine-in",
    table: String(qrOrder.table),
    customer: primary.customer || qrOrder.customer || "",
    customerId: primary.customerId || "",
    note: [primary.note, qrOrder.note].filter(Boolean).join("; ").slice(0, 600),
    paymentMethod: primary.paymentMethod || "Cash",
    items,
    subtotal: amounts.subtotal,
    discount: amounts.manualDiscount,
    loyaltyDiscount: amounts.loyaltyDiscount,
    loyaltyDiscountPercent,
    serviceCharge: amounts.serviceCharge,
    taxRate: appliedTaxRate,
    tax: amounts.tax,
    total: amounts.total,
    kotNumber: Number(primary.kotNumber) || 0,
    kotSentItems: Array.isArray(primary.kotSentItems) ? primary.kotSentItems : [],
    kotHistory: Array.isArray(primary.kotHistory) ? primary.kotHistory : [],
    qrOrderIds: [...new Set([...existingQrIds, qrOrder.id])],
  };
  const tableIds = new Set(tableOrders.map((entry) => entry.id));
  const nextOrders = runningOrders.filter((entry) => !entry || !tableIds.has(entry.id));
  nextOrders.push(merged);
  if (!save(STORAGE_KEYS.runningOrders, nextOrders)) return null;
  runningOrders = nextOrders;
  renderOrderCustomers();
  renderTableControls(activeOrderTable);
  renderRunningOrders();
  renderDashboard();
  return merged;
}

async function handleQrOrder(orderId, status) {
  const qrOrder = incomingQrOrders.find((entry) => entry.id === orderId);
  if (!qrOrder) return;
  try {
    let mergedOrder = null;
    if (status === "accepted") {
      mergedOrder = mergeQrOrderIntoRunningOrders(qrOrder);
      if (!mergedOrder) return;
    }
    const result = await qrApiRequest(`/api/qr/orders/${encodeURIComponent(orderId)}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    incomingQrOrders = incomingQrOrders.filter((entry) => entry.id !== orderId);
    renderIncomingQrOrders();
    if (status === "accepted") {
      activeRunningFilter = "dine-in";
      document.querySelectorAll("[data-running-filter]").forEach((button) =>
        button.classList.toggle("active", button.dataset.runningFilter === activeRunningFilter));
      setView("running");
      openRunningOrderDialog(mergedOrder);
      openKOTPreview();
      notify(`QR order ${result.order.number} accepted. Review the ticket before sending it to the kitchen.`);
    } else notify(`QR order ${result.order.number} rejected.`);
  } catch (error) {
    console.error(`Could not ${status} QR order ${orderId}.`, error);
    $("#qrIncomingStatus").textContent = error && error.message ? error.message : `Could not ${status} the QR order.`;
    $("#qrIncomingStatus").classList.add("is-error");
  }
}

function updateOrderModeFields() {
  const dineIn = activeOrderMode === "dine-in";
  $("#orderFields").classList.toggle("without-table", !dineIn);
  elements.orderTableSelect.hidden = !dineIn;
  elements.tableRail.hidden = !dineIn;
  if (!dineIn) {
    elements.orderTableSelect.value = "";
    activeOrderTable = "";
  }
  document.querySelectorAll("[data-order-table]").forEach((button) => {
    button.classList.toggle("active", dineIn && button.dataset.orderTable === elements.orderTableSelect.value);
  });
}

function updateTableAmounts() {
  const selectedTable = elements.orderTableSelect.value;
  for (const button of document.querySelectorAll("[data-order-table]")) {
    const table = button.dataset.orderTable;
    const total = selectedTable === table
      ? getOrderTotal([...orderCart.values()], activeOrderTaxRate, elements.orderDiscount.value, elements.orderServiceCharge.value, activeCustomerLoyaltyPercent)
      : runningOrders.filter((order) => order && String(order.table) === table)
        .reduce((sum, order) => sum + runningOrderTotal(order), 0);
    button.querySelector(".table-amount").textContent = money(total);
  }
}

function renderOrderItems() {
  elements.orderItems.innerHTML = [...orderCart.values()].map((item) => `
    <div class="order-item-row">
      <span>${escapeHtml(item.name)}</span>
      <div class="order-quantity"><button type="button" data-order-cart-action="decrease" data-order-cart-id="${escapeHtml(item.id)}">−</button><strong>${item.quantity}</strong><button type="button" data-order-cart-action="increase" data-order-cart-id="${escapeHtml(item.id)}">＋</button></div>
      <strong>${money(item.price * item.quantity)}</strong>
      <button class="order-item-remove" type="button" data-order-cart-remove="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">×</button>
    </div>`).join("");
  const amounts = getOrderAmounts(
    [...orderCart.values()],
    activeOrderTaxRate,
    elements.orderDiscount.value,
    elements.orderServiceCharge.value,
    activeCustomerLoyaltyPercent,
  );
  elements.orderSubtotal.textContent = money(amounts.subtotal);
  $("#orderLoyaltyDiscountRow").hidden = amounts.loyaltyDiscount === 0;
  $("#orderLoyaltyDiscount").textContent = `−${money(amounts.loyaltyDiscount)}`;
  elements.orderTaxRateLabel.textContent = String(activeOrderTaxRate);
  elements.orderTaxAmount.textContent = money(amounts.tax);
  elements.orderDialogTotal.textContent = money(amounts.total);
  elements.orderDiscount.max = String(amounts.subtotal);
  $("#previewKotButton").hidden = orderCart.size === 0 && activeOrderKOT.kotSentItems.length === 0;
  updateTableAmounts();
}

function getOrdersForTable(table) {
  return runningOrders.filter((order) =>
    order && Number(order.table) === Number(table) && (!order.mode || order.mode === "dine-in"));
}

function loadOrderIntoForm(order) {
  editingRunningOrderId = order ? order.id : "";
  orderCart = new Map((order && Array.isArray(order.items) ? order.items : [])
    .filter((item) => item && typeof item === "object")
    .map((item) => [item.id || item.name, { ...item, id: item.id || item.name }]));
  activeOrderTaxRate = order && order.taxRate != null && Number.isFinite(Number(order.taxRate)) ? Number(order.taxRate) : taxRate;
  activeOrderKOT = {
    kotNumber: Number(order && order.kotNumber) || 0,
    kotSentItems: Array.isArray(order && order.kotSentItems) ? order.kotSentItems : [],
    kotHistory: Array.isArray(order && order.kotHistory) ? order.kotHistory : [],
  };
  elements.orderDiscount.value = String(Math.max(Number(order && order.discount) || 0, 0));
  elements.orderServiceCharge.value = String(Math.max(Number(order && order.serviceCharge) || 0, 0));
  $("#orderNote").value = order && typeof order.note === "string" ? order.note : "";
  const savedCustomer = customers.find((customer) =>
    customer && (customer.id === (order && order.customerId) || (order && order.customer && customer.name === order.customer)));
  $("#orderCustomerSelect").value = savedCustomer
    ? savedCustomer.id
    : order && order.customer === "Walk-in" ? "Walk-in"
      : order && order.customer ? `legacy:${order.customer}` : "";
  activeCustomerLoyaltyPercent = savedCustomer
    ? Number(savedCustomer.loyaltyDiscountPercent) || 0
    : Number(order && order.loyaltyDiscountPercent) || 0;
  $("#orderPaymentMethod").value = order ? order.paymentMethod || "Cash" : "Cash";
}

function loadTableOrder(table) {
  activeOrderTable = String(table || "");
  const matches = getOrdersForTable(activeOrderTable);
  if (!matches.length) {
    loadOrderIntoForm(null);
    return;
  }

  const primary = matches[0];
  if (matches.length === 1) {
    loadOrderIntoForm(primary);
    return;
  }

  const mergedItems = new Map();
  for (const order of matches) {
    for (const item of Array.isArray(order.items) ? order.items : []) {
      if (!item || typeof item !== "object") continue;
      const key = item.id || item.name;
      const current = mergedItems.get(key);
      mergedItems.set(key, current
        ? { ...current, quantity: Number(current.quantity) + Number(item.quantity) }
        : { ...item, id: key });
    }
  }
  loadOrderIntoForm({ ...primary, items: [...mergedItems.values()] });
}

function persistOrderSnapshot(order) {
  const tableOrders = order.mode === "dine-in" && order.table ? getOrdersForTable(order.table) : [];
  const tableOrderIds = new Set(tableOrders.map((entry) => entry.id).filter(Boolean));
  let updated = false;
  const next = [];
  for (const entry of runningOrders) {
    if (entry && entry.id === order.id) {
      next.push(order);
      updated = true;
    } else if (entry && entry.id && tableOrderIds.has(entry.id)) {
      continue;
    } else {
      next.push(entry);
    }
  }
  if (!updated) next.push(order);
  if (!save(STORAGE_KEYS.runningOrders, next)) return false;
  runningOrders = next;
  editingRunningOrderId = order.id;
  activeOrderKOT = {
    kotNumber: Number(order.kotNumber) || 0,
    kotSentItems: Array.isArray(order.kotSentItems) ? order.kotSentItems : [],
    kotHistory: Array.isArray(order.kotHistory) ? order.kotHistory : [],
  };
  renderTableControls(activeOrderTable);
  renderRunningOrders();
  return true;
}

function persistActiveOrderDraft() {
  if (orderCart.size === 0 && !editingRunningOrderId) return true;
  return persistOrderSnapshot(makeRunningOrder());
}

function switchOrderTable(table) {
  const nextTable = String(table || "");
  if (nextTable === activeOrderTable) return true;
  if (!persistActiveOrderDraft()) {
    renderTableControls(activeOrderTable);
    return false;
  }
  loadTableOrder(nextTable);
  renderTableControls(activeOrderTable);
  updateOrderModeFields();
  $("#runningOrderDialogTitle").textContent = editingRunningOrderId ? `Table ${activeOrderTable} · Running order` : `Table ${activeOrderTable} · New order`;
  renderOrderItems();
  return true;
}

function switchOrderMode(mode) {
  if (mode === activeOrderMode) return;
  if (!persistActiveOrderDraft()) return;
  activeOrderMode = mode;
  document.querySelectorAll("[data-order-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.orderMode === mode);
  });
  if (mode === "dine-in") loadTableOrder(tableNumbers[0] || "");
  else {
    activeOrderTable = "";
    loadOrderIntoForm(null);
  }
  renderTableControls(activeOrderTable);
  updateOrderModeFields();
  $("#runningOrderDialogTitle").textContent = mode === "dine-in" ? "Dine-in order" : `${mode === "takeaway" ? "Takeaway" : "Delivery"} order`;
  renderOrderItems();
}

function openRunningOrderDialog(order) {
  const defaultMode = ["dine-in", "takeaway", "delivery"].includes(activeRunningFilter)
    ? activeRunningFilter
    : "dine-in";
  activeOrderMode = order ? order.mode || "dine-in" : defaultMode;
  const selectedTable = activeOrderMode === "dine-in" ? (order ? order.table || "" : tableNumbers[0] || "") : "";
  if (activeOrderMode === "dine-in" && selectedTable) loadTableOrder(selectedTable);
  else if (order) {
    activeOrderTable = "";
    loadOrderIntoForm(order);
  }
  else {
    activeOrderTable = "";
    loadOrderIntoForm(order || null);
  }
  $("#runningOrderDialogTitle").textContent = editingRunningOrderId ? "Edit Order" : "Add Order";
  renderTableControls(activeOrderTable);
  document.querySelectorAll("[data-order-mode]").forEach((button) => button.classList.toggle("active", button.dataset.orderMode === activeOrderMode));
  updateOrderModeFields();
  $("#orderItemSearch").value = "";
  elements.orderItemCategory.value = "";
  $("#orderPaymentDetails").hidden = false;
  $("#paymentSummaryToggle").setAttribute("aria-expanded", "true");
  renderOrderProducts();
  renderOrderItems();
  elements.runningOrderDialog.showModal();
}

function addTable() {
  let nextTable = 1;
  while (tableNumbers.includes(nextTable)) nextTable += 1;
  try {
    ensureTableQrToken(nextTable);
  } catch (error) {
    console.error("Could not create a QR code for the new table.", error);
    notify(error && error.message ? error.message : "Could not create a QR code for the new table.");
    return;
  }
  const nextTables = [...tableNumbers, nextTable].sort((a, b) => a - b);
  if (!save(STORAGE_KEYS.tables, nextTables)) return;
  tableNumbers = nextTables;
  renderTableQrCodes();
  renderTableControls(activeOrderTable);
  if (activeOrderMode === "dine-in") switchOrderTable(String(nextTable));
  else updateOrderModeFields();
  notify(`Table ${nextTable} added.`);
}

function openProductDialog(product) {
  elements.productForm.dataset.productId = product ? product.id : "";
  elements.productDialogTitle.textContent = product ? "Edit product" : "Add product";
  elements.productName.value = product ? product.name : "";
  elements.productCategory.value = product ? product.category : "";
  elements.productPrice.value = product ? product.price : "";
  elements.productError.hidden = true;
  elements.productDialog.showModal();
  elements.productName.focus();
}

function getInvoiceNumber(createdAt) {
  const date = new Date(createdAt);
  const datePart = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const prefix = `RS-${datePart}-`;
  const highestSequence = bills.reduce((highest, bill) => {
    if (!bill.invoiceNumber || !bill.invoiceNumber.startsWith(prefix)) return highest;
    return Math.max(highest, Number(bill.invoiceNumber.slice(prefix.length)) || 0);
  }, 0);
  return `${prefix}${String(highestSequence + 1).padStart(4, "0")}`;
}

function makeBill() {
  const { subtotal, discount, tax, total } = getAmounts();
  const createdAt = new Date().toISOString();
  return {
    id: globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    invoiceNumber: getInvoiceNumber(createdAt),
    createdAt,
    orderMode: "counter",
    customer: elements.customer.value.trim(),
    paymentMethod: elements.paymentMethod.value,
    items: [...cart.values()].map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      amount: roundMoney(item.price * item.quantity),
    })),
    subtotal,
    discount,
    taxRate,
    tax,
    total,
  };
}

function receiptMarkup(bill) {
  const dateText = new Date(bill.createdAt).toLocaleString("en-IN");
  const loyaltyDiscount = Number(bill.loyaltyDiscount) || 0;
  const manualDiscount = bill.manualDiscount != null
    ? Number(bill.manualDiscount) || 0
    : Math.max((Number(bill.discount) || 0) - loyaltyDiscount, 0);
  const itemMarkup = bill.items.map((item) => `
    <div class="receipt-line"><span>${escapeHtml(item.name)} × ${item.quantity}<br /><small>${money(item.price)} each</small></span><span>${money(item.amount != null ? item.amount : item.price * item.quantity)}</span></div>
  `).join("");
  return `<div class="receipt-brand"><strong>Raswanti</strong><span>ICE CREAM &amp; FAST FOOD</span><span>Thank you for visiting!</span></div>
    <div class="receipt-meta">
      <div class="receipt-line"><span>Bill</span><strong>${escapeHtml(bill.invoiceNumber)}</strong></div>
      <div class="receipt-line"><span>Date</span><span>${escapeHtml(dateText)}</span></div>
      <div class="receipt-line"><span>Customer</span><span>${escapeHtml(bill.customer || "Walk-in")}</span></div>
    </div>
    <div class="receipt-items">${itemMarkup}</div>
    <div class="receipt-totals">
      <div class="receipt-line"><span>Subtotal</span><span>${money(bill.subtotal)}</span></div>
      ${manualDiscount ? `<div class="receipt-line"><span>Discount</span><span>−${money(manualDiscount)}</span></div>` : ""}
      ${loyaltyDiscount ? `<div class="receipt-line"><span>Loyalty discount (${Number(bill.loyaltyDiscountPercent) || 0}%)</span><span>−${money(loyaltyDiscount)}</span></div>` : ""}
      ${bill.taxRate ? `<div class="receipt-line"><span>GST (${bill.taxRate}%)</span><span>${money(bill.tax)}</span></div>` : ""}
      ${bill.serviceCharge ? `<div class="receipt-line"><span>Service charge</span><span>${money(bill.serviceCharge)}</span></div>` : ""}
      <div class="receipt-line receipt-grand"><span>Total</span><span>${money(bill.total)}</span></div>
      <div class="receipt-line"><span>Paid by</span><span>${escapeHtml(bill.paymentMethod)}</span></div>
    </div>
    <div class="receipt-thanks">Have a sweet day!</div>
    <div class="receipt-payment">
      <span>Scan to Pay</span>
      <img src="assets/QR.jpg" alt="Paytm UPI QR code for paytm.s4hbwbd@pty" />
    </div>`;
}

function showBill(bill) {
  if (!bill) {
    notify("That bill could not be found.");
    return;
  }
  activeReceiptBill = bill;
  elements.receiptContent.innerHTML = receiptMarkup(bill);
  elements.receiptDialog.showModal();
}

function updateMobileBackButton() {
  const backButton = $(".sidebar-toggle");
  if (window.matchMedia("(max-width: 740px)").matches) {
    backButton.hidden = activeViewName === "home";
    backButton.textContent = "←";
    backButton.setAttribute("aria-label", "Back");
    backButton.title = "Back";
    return;
  }
  backButton.hidden = false;
  backButton.textContent = document.querySelector(".sidebar").classList.contains("collapsed") ? "›" : "‹";
  backButton.setAttribute("aria-label", "Toggle menu");
  backButton.removeAttribute("title");
}

function setView(viewName, recordHistory = true) {
  const views = {
    home: elements.homeView,
    billing: elements.billingView,
    bills: elements.billsView,
    products: elements.productsView,
    more: elements.moreView,
    running: elements.runningView,
  };
  if (!Object.prototype.hasOwnProperty.call(views, viewName)) return;
  if (viewName !== activeViewName) {
    activeViewName = viewName;
    if (recordHistory) history.pushState({ raswantiBillingView: viewName }, "", location.href);
  }
  for (const [name, view] of Object.entries(views)) view.hidden = name !== viewName;
  document.querySelectorAll(".nav-button").forEach((button) => {
    const active = button.dataset.view === viewName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  $("#topbarTitle").textContent = viewName === "billing" ? "Items"
    : viewName === "bills" ? "Reports"
    : viewName === "products" ? "Products"
    : viewName === "more" ? "More"
    : viewName === "running" ? "Running orders"
    : "Home";
  updateMobileBackButton();
  if (viewName === "home") renderDashboard();
  if (viewName === "running") renderRunningOrders();
  if (viewName === "bills") renderBills();
  if (viewName === "products") renderProductRows();
}

function navigateBack() {
  const dialogs = [...document.querySelectorAll("dialog[open]")];
  const openDialog = dialogs[dialogs.length - 1];
  if (openDialog) {
    if (openDialog === elements.runningOrderDialog && !persistActiveOrderDraft()) return;
    if (openDialog === elements.kotDialog) pendingKOT = null;
    openDialog.close();
    return;
  }
  if (activeViewName === "home") return;
  if (history.state && history.state.raswantiBillingView) history.back();
  else setView("home");
}

function startCheckout() {
  if (cart.size === 0) return;
  const total = getAmounts().total;
  elements.paymentTotal.textContent = money(total);
  elements.cashReceived.value = total.toFixed(2);
  elements.checkoutError.hidden = true;
  updatePaymentFields();
  elements.checkoutDialog.showModal();
}

function updatePaymentFields() {
  const cashPayment = elements.paymentMethod.value === "Cash";
  elements.cashReceivedField.hidden = !cashPayment;
  elements.changeRow.hidden = !cashPayment;
  updateChange();
}

function updateChange() {
  const total = getAmounts().total;
  const received = Number(elements.cashReceived.value) || 0;
  elements.changeAmount.textContent = money(Math.max(received - total, 0));
}

function exportBackup() {
  const backup = {
    exportedAt: new Date().toISOString(),
    shop: "Raswanti Ice Cream & Fast Food",
    products,
    bills,
    customers,
    runningOrders,
    tables: tableNumbers,
    taxRate,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `raswanti-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("Backup downloaded.");
}

function openKOTPreview() {
  if (orderCart.size === 0 && activeOrderKOT.kotSentItems.length === 0) {
    notify("Add items before printing a kitchen ticket.");
    return;
  }
  const order = makeRunningOrder();
  const previous = new Map((order.kotSentItems || []).map((item) => [String(item.id || item.name), item]));
  const current = new Map(order.items.map((item) => [String(item.id || item.name), item]));
  const keys = new Set([...previous.keys(), ...current.keys()]);
  const changes = [];
  const nextSentItems = [];

  for (const key of keys) {
    const sentItem = previous.get(key);
    const currentItem = current.get(key);
    const sentQuantity = Number(sentItem && sentItem.quantity) || 0;
    const currentQuantity = Number(currentItem && currentItem.quantity) || 0;
    const item = currentItem || sentItem;
    const difference = currentQuantity - sentQuantity;
    if (difference) changes.push({ ...item, quantity: Math.abs(difference), void: difference < 0 });
    nextSentItems.push({ ...item, id: item.id || item.name, quantity: currentQuantity });
  }
  const lastTicket = order.kotHistory[order.kotHistory.length - 1];
  const reprint = changes.length === 0 && Boolean(lastTicket);
  if (changes.length === 0 && !reprint) {
    notify("No new or changed items to send to the kitchen.");
    return;
  }
  const ticketItems = reprint ? lastTicket.items : changes;
  const number = reprint ? lastTicket.number : (Number(order.kotNumber) || 0) + 1;
  const createdAt = reprint ? lastTicket.createdAt : new Date().toISOString();
  const ticketLabel = order.table ? `Table ${order.table}` : order.modeLabel;
  pendingKOT = {
    order,
    number,
    createdAt,
    changes: ticketItems,
    nextSentItems,
    reprint,
  };
  $("#printKotButton").textContent = reprint ? "Reprint KOT" : "Print KOT";
  elements.kotContent.innerHTML = `
    <div class="kot-brand"><strong>RASWANTI</strong><span>KITCHEN ORDER TICKET</span></div>
    <div class="kot-meta">
      <div class="kot-line"><span>KOT</span><strong>#${number}</strong></div>
      <div class="kot-line"><span>Order</span><strong>${escapeHtml(ticketLabel)}</strong></div>
      ${reprint ? '<div class="kot-line kot-void"><span>REPRINT</span><span></span></div>' : ""}
      <div class="kot-line"><span>Customer</span><span>${escapeHtml(order.customer || "Walk-in")}</span></div>
      ${order.note ? `<div class="kot-line"><span>Note</span><span>${escapeHtml(order.note)}</span></div>` : ""}
      <div class="kot-line"><span>Time</span><span>${escapeHtml(new Date(createdAt).toLocaleString("en-IN"))}</span></div>
    </div>
    <div class="kot-lines">${ticketItems.map((item) => `
      <div class="kot-line ${item.void ? "kot-void" : ""}">
        <span>${item.void ? "VOID · " : ""}${escapeHtml(item.name)}${item.void ? "" : ""}</span>
        <strong>${item.void ? "−" : ""}${item.quantity}</strong>
      </div>`).join("")}</div>`;
  elements.kotDialog.showModal();
}

async function printPendingKOT() {
  if (isPrintingKOT) return;
  if (!pendingKOT) {
    notify("Prepare the kitchen ticket again before printing.");
    return;
  }
  isPrintingKOT = true;
  $("#printKotButton").disabled = true;
  try {
    const ticket = pendingKOT;
    if (!ticket.reprint) {
      const savedOrder = {
        ...ticket.order,
        kotNumber: ticket.number,
        kotSentItems: ticket.nextSentItems,
        kotHistory: [...(ticket.order.kotHistory || []), { number: ticket.number, createdAt: ticket.createdAt, items: ticket.changes }].slice(-50),
      };
      if (!persistOrderSnapshot(savedOrder)) return;
      pendingKOT = { ...ticket, reprint: true, nextSentItems: null };
    }
    const printed = await printKotTicket(ticket);
    if (!printed) {
      pendingKOT = { ...ticket, reprint: true, nextSentItems: null };
      $("#printKotButton").textContent = "Retry KOT";
      return;
    }
    pendingKOT = null;
    elements.kotDialog.close();
  } finally {
    isPrintingKOT = false;
    $("#printKotButton").disabled = false;
  }
}

function makeRunningOrder() {
  const mode = activeOrderMode;
  const items = [...orderCart.values()].map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
  }));
  const existingOrder = runningOrders.find((order) => order && order.id === editingRunningOrderId);
  const nextNumber = runningOrders.reduce((highest, order) => Math.max(highest, Number(order.number) || 0), 0) + 1;
  const discount = Number(elements.orderDiscount.value) || 0;
  const serviceCharge = Number(elements.orderServiceCharge.value) || 0;
  const appliedTaxRate = Number.isFinite(Number(activeOrderTaxRate)) ? Number(activeOrderTaxRate) : taxRate;
  const selectedCustomerValue = $("#orderCustomerSelect").value;
  const selectedCustomer = customers.find((customer) => customer && customer.id === selectedCustomerValue);
  const customerName = selectedCustomer
    ? selectedCustomer.name
    : selectedCustomerValue.startsWith("legacy:") ? selectedCustomerValue.slice("legacy:".length)
      : selectedCustomerValue === "Walk-in" ? "Walk-in" : "";
  const loyaltyDiscountPercent = selectedCustomer
    ? Number(selectedCustomer.loyaltyDiscountPercent) || 0
    : activeCustomerLoyaltyPercent;
  const amounts = getOrderAmounts(items, appliedTaxRate, discount, serviceCharge, loyaltyDiscountPercent);
  return {
    id: editingRunningOrderId || (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`),
    number: existingOrder ? existingOrder.number : nextNumber,
    createdAt: existingOrder ? existingOrder.createdAt : new Date().toISOString(),
    mode,
    modeLabel: mode === "dine-in" ? "Dine-in" : mode === "takeaway" ? "Takeaway" : "Delivery",
    table: mode === "dine-in" ? activeOrderTable : "",
    customer: customerName,
    customerId: selectedCustomer ? selectedCustomer.id : "",
    note: $("#orderNote").value.trim(),
    paymentMethod: $("#orderPaymentMethod").value,
    items,
    subtotal: amounts.subtotal,
    discount: amounts.manualDiscount,
    loyaltyDiscount: amounts.loyaltyDiscount,
    loyaltyDiscountPercent,
    serviceCharge: amounts.serviceCharge,
    taxRate: appliedTaxRate,
    tax: amounts.tax,
    total: amounts.total,
    kotNumber: activeOrderKOT.kotNumber,
    kotSentItems: activeOrderKOT.kotSentItems,
    kotHistory: activeOrderKOT.kotHistory,
    qrOrderIds: Array.isArray(existingOrder && existingOrder.qrOrderIds) ? existingOrder.qrOrderIds : [],
  };
}

function saveRunningOrder() {
  if (orderCart.size === 0 && !editingRunningOrderId) {
    notify("Add at least one item to the order.");
    return;
  }
  const editingIdBeforeSave = editingRunningOrderId;
  const order = makeRunningOrder();
  if (!persistOrderSnapshot(order)) return;
  editingRunningOrderId = "";
  elements.runningOrderDialog.close();
  renderRunningOrders();
  notify(editingIdBeforeSave ? "Running order updated." : "Running order added.");
}

function completeRunningOrder(orderId, printReceipt) {
  const order = orderId
    ? (editingRunningOrderId ? makeRunningOrder() : runningOrders.find((entry) => entry && entry.id === orderId))
    : makeRunningOrder();
  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    notify("Add at least one item to the order.");
    return;
  }
  if (order.items.some((item) =>
    !item || typeof item !== "object" ||
    !Number.isFinite(Number(item.price)) || Number(item.price) < 0 ||
    !Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0)) {
    notify("This order contains invalid saved items and cannot be billed.");
    return;
  }
  const createdAt = new Date().toISOString();
  const billTaxRate = order.taxRate != null && Number.isFinite(Number(order.taxRate)) ? Number(order.taxRate) : taxRate;
  const amounts = getOrderAmounts(order.items, billTaxRate, order.discount, order.serviceCharge, order.loyaltyDiscountPercent);
  const bill = {
    id: globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    invoiceNumber: getInvoiceNumber(createdAt),
    createdAt,
    orderMode: ["dine-in", "takeaway", "delivery"].includes(order.mode) ? order.mode : "counter",
    customer: order.customer || (order.table ? `Table ${order.table}` : "Walk-in"),
    customerId: order.customerId || "",
    paymentMethod: order.paymentMethod || "Cash",
    items: order.items.map((item) => ({ ...item, amount: roundMoney(item.price * item.quantity) })),
    subtotal: amounts.subtotal,
    discount: amounts.discount,
    manualDiscount: amounts.manualDiscount,
    loyaltyDiscount: amounts.loyaltyDiscount,
    loyaltyDiscountPercent: Number(order.loyaltyDiscountPercent) || 0,
    serviceCharge: amounts.serviceCharge,
    taxRate: billTaxRate,
    tax: amounts.tax,
    total: amounts.total,
  };
  const nextRunning = runningOrders.filter((entry) => !entry || entry.id !== order.id);
  const updates = [{ key: STORAGE_KEYS.bills, value: [...bills, bill] }];
  if (orderId) updates.push({ key: STORAGE_KEYS.runningOrders, value: nextRunning });
  if (!saveBatch(updates)) return;
  bills = updates[0].value;
  if (orderId) runningOrders = nextRunning;
  elements.runningOrderDialog.close();
  renderAll();
  setView("bills");
  editingRunningOrderId = "";
  showBill(bill);
  if (printReceipt) setTimeout(() => printBill(bill), 100);
}

function getThermalPrinter() {
  return window.RaswantiThermalPrinter && window.RaswantiThermalPrinter.ThermalPrinter;
}

function canUseWebUSB() {
  return Boolean(window.isSecureContext && navigator.usb && typeof navigator.usb.requestDevice === "function");
}

function hasSavedPrinter() {
  if (printerSettings.transport === "usb" || printerSettings.transport === "webusb") {
    return Number.isInteger(printerSettings.vendorId) && Number.isInteger(printerSettings.productId);
  }
  return Boolean(printerSettings.address);
}

function hasConfiguredDirectPrinter() {
  if (!window.RaswantiThermalPrint || !hasSavedPrinter()) return false;
  if (printerSettings.transport === "webusb") return canUseWebUSB();
  return Boolean(getThermalPrinter());
}

function setPrinterStatus(message, isError = false) {
  const status = $("#printerStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function renderPrinterSettings(preserveStatus = false) {
  const plugin = getThermalPrinter();
  const webUSB = canUseWebUSB();
  const paperWidth = $("#printerPaperWidth");
  const density = $("#printerDensity");
  const deviceSelect = $("#printerDeviceSelect");
  if (!paperWidth || !density || !deviceSelect) return;
  paperWidth.value = String(printerSettings.paperWidth);
  density.value = String(printerSettings.density);
  deviceSelect.replaceChildren(new Option("Choose a printer", ""));
  availablePrinters.forEach((device, index) => {
    const transport = device.transport === "ble" || device.kind === "le" ? "ble" : device.transport;
    const type = {
      ble: "BLE",
      bluetooth: "Bluetooth SPP",
      usb: "USB",
      webusb: "USB",
    }[transport] || "Printer";
    deviceSelect.add(new Option(`${device.name || "Unnamed printer"} (${type})`, String(index)));
  });
  deviceSelect.disabled = (!plugin && !webUSB) || availablePrinters.length === 0;
  $("#refreshPrintersButton").disabled = !plugin;
  $("#scanBlePrintersButton").disabled = !plugin;
  $("#findUsbPrintersButton").disabled = !plugin && !webUSB;
  $("#savePrinterButton").disabled = (!plugin && !webUSB) || availablePrinters.length === 0 || !deviceSelect.value;
  $("#testPrinterButton").disabled = !hasConfiguredDirectPrinter();
  $("#removePrinterButton").hidden = !hasSavedPrinter();
  paperWidth.disabled = !plugin && !webUSB;
  density.disabled = !plugin && !webUSB;

  if (!preserveStatus) {
    if (printerSettingsLoadError) {
      setPrinterStatus("Saved printer settings could not be read. Choose a printer again and save its settings.", true);
    } else if (hasSavedPrinter() && hasConfiguredDirectPrinter()) {
      const type = {
        ble: "BLE",
        bluetooth: "Bluetooth SPP",
        usb: "Android USB",
        webusb: "WebUSB",
      }[printerSettings.transport];
      setPrinterStatus(`Selected: ${printerSettings.name} (${type}). Run a test print to check the connection.`);
    } else if (printerSettings.transport === "webusb" && !webUSB) {
      setPrinterStatus("This browser cannot access the saved USB printer. Use HTTPS in a WebUSB-capable browser or print through Android.");
    } else if (hasSavedPrinter() && printerSettings.transport !== "webusb" && !plugin) {
      setPrinterStatus("The saved Android printer can only print from the Android app. Configure a separate USB printer for this browser.");
    } else if (plugin) {
      setPrinterStatus("Android USB access is granted during setup and may be requested again after reconnecting the printer. Bluetooth printers can be paired or scanned here.");
    } else if (webUSB) {
      setPrinterStatus("USB printing is supported in this secure browser. Connect a printer here and approve its one-time device selection; later tickets print directly.");
    } else {
      setPrinterStatus("USB printing from the website needs HTTPS and WebUSB (Chrome or Edge). Use the Android app or the system print dialog in unsupported browsers.");
    }
  }
}

function persistPrinterSettings() {
  if (!savePrinterSettings()) return false;
  renderPrinterSettings();
  return true;
}

function printerErrorMessage(error, action) {
  const code = error && error.code;
  const isUsb = printerSettings.transport === "usb" || printerSettings.transport === "webusb";
  if (isUsb && (code === "permission_denied" || ["NotAllowedError", "SecurityError"].includes(error && error.name))) {
    return "USB access was denied. Reconnect the printer from More and approve access once during setup.";
  }
  if (code === "permission_denied") return "Bluetooth permission was denied. Allow Nearby devices in Android app permissions, then try again.";
  if (code === "not_found") return isUsb
    ? "USB printer not found. Check its cable and connection, then reconnect it from More."
    : "Printer not found. Check that it is powered on and paired, then select it again.";
  if (code === "connect_failed") return isUsb
    ? "Could not open the USB printer. Check its cable and supported USB print mode."
    : "Could not connect to the printer. Check its power, Bluetooth pairing, and supported print mode.";
  if (code === "write_failed") return isUsb
    ? "The USB connection dropped while sending the ticket. Check the cable and printer, then retry."
    : "The printer connection dropped while sending the ticket. Check paper and Bluetooth, then retry.";
  if (code === "unavailable") return isUsb ? "USB printing is unavailable on this device." : "Bluetooth printing is unavailable on this device.";
  return `${action} failed: ${error && error.message ? error.message : "Unknown printer error."}`;
}

async function listPairedPrinters() {
  const plugin = getThermalPrinter();
  if (!plugin) return;
  $("#refreshPrintersButton").disabled = true;
  setPrinterStatus("Looking for paired Bluetooth printers…");
  try {
    const result = await plugin.list({ transport: "bluetooth" });
    availablePrinters = result.devices || [];
    renderPrinterSettings(true);
    setPrinterStatus(availablePrinters.length
      ? `Found ${availablePrinters.length} paired printer${availablePrinters.length === 1 ? "" : "s"}. Choose one, then tap Use this printer.`
      : "No paired Bluetooth printers found. Pair the printer in Android Bluetooth settings, then try again.");
  } catch (error) {
    console.error("Could not list paired Bluetooth printers.", error);
    setPrinterStatus(printerErrorMessage(error, "Finding printers"), true);
  } finally {
    $("#refreshPrintersButton").disabled = false;
    renderPrinterSettings(true);
  }
}

async function scanBlePrinters() {
  const plugin = getThermalPrinter();
  if (!plugin) return;
  $("#scanBlePrintersButton").disabled = true;
  setPrinterStatus("Scanning for nearby BLE printers (up to 10 seconds)…");
  try {
    const result = await plugin.scan({ transport: "ble", timeoutMs: 10000 });
    availablePrinters = (result.devices || []).map((device) => ({ ...device, transport: "ble" }));
    renderPrinterSettings(true);
    setPrinterStatus(availablePrinters.length
      ? `Found ${availablePrinters.length} BLE printer${availablePrinters.length === 1 ? "" : "s"}. Choose one, then tap Use this printer.`
      : "No named BLE printers found. If the printer supports Bluetooth SPP, pair it in Android settings and use Find paired printers.");
  } catch (error) {
    console.error("Could not scan for BLE printers.", error);
    setPrinterStatus(printerErrorMessage(error, "BLE scan"), true);
  } finally {
    $("#scanBlePrintersButton").disabled = false;
    renderPrinterSettings(true);
  }
}

async function findUsbPrinters() {
  const plugin = getThermalPrinter();
  const button = $("#findUsbPrintersButton");
  availablePrinters = [];
  button.disabled = true;
  setPrinterStatus(plugin
    ? "Looking for connected USB printers…"
    : "Choose the USB printer in your browser's device prompt…");
  try {
    if (plugin) {
      const result = await plugin.list({ transport: "usb" });
      availablePrinters = (result.devices || [])
        .filter((device) => device.canPrint !== false)
        .map((device) => ({ ...device, transport: "usb" }));
      renderPrinterSettings(true);
      setPrinterStatus(availablePrinters.length
        ? `Found ${availablePrinters.length} USB printer${availablePrinters.length === 1 ? "" : "s"}. Choose one, then tap Use this printer.`
        : "No compatible USB printer found. Connect it by USB and try again.");
      return;
    }
    if (!canUseWebUSB()) {
      setPrinterStatus("USB printing from the website requires HTTPS and WebUSB support.", true);
      return;
    }
    const device = await navigator.usb.requestDevice({
      filters: [{ classCode: 0 }, { classCode: 7 }, { classCode: 255 }],
    });
    availablePrinters = [{
      transport: "webusb",
      vendorId: device.vendorId,
      productId: device.productId,
      serialNumber: device.serialNumber || "",
      name: device.productName || "USB printer",
      webDevice: device,
    }];
    renderPrinterSettings(true);
    setPrinterStatus(`Selected ${device.productName || "USB printer"}. Tap Use this printer to authorize and save it.`);
  } catch (error) {
    if (error && error.name === "NotFoundError") {
      setPrinterStatus("USB printer selection was canceled.");
    } else {
      console.error("Could not find USB printers.", error);
      setPrinterStatus(printerErrorMessage(error, "Finding USB printers"), true);
    }
  } finally {
    renderPrinterSettings(true);
  }
}

async function useSelectedPrinter() {
  const selectedValue = $("#printerDeviceSelect").value;
  const index = Number(selectedValue);
  const device = availablePrinters[index];
  if (selectedValue === "" || !Number.isInteger(index) || !device) {
    setPrinterStatus("Choose an available printer first.", true);
    return;
  }
  const transport = device.transport === "ble" || device.kind === "le"
    ? "ble"
    : device.transport === "usb" || device.transport === "webusb"
      ? device.transport
      : "bluetooth";
  if (transport !== "usb" && transport !== "webusb" && !device.address) {
    setPrinterStatus("The selected Bluetooth printer does not have a valid address.", true);
    return;
  }
  const target = transport === "usb"
    ? { transport, vendorId: Number(device.vendorId), productId: Number(device.productId) }
    : transport === "webusb"
      ? null
      : { transport, address: device.address };
  $("#savePrinterButton").disabled = true;
  const previousSettings = printerSettings;
  try {
    if (transport === "webusb") {
      await window.RaswantiThermalPrint.validateWebUsbDevice(device.webDevice);
    } else {
      const plugin = getThermalPrinter();
      if (!plugin) throw new Error("This printer transport is only available in the Android app.");
      const permission = await plugin.requestPermission(target);
      if (permission && permission.granted === false) {
        setPrinterStatus(transport === "usb"
          ? "USB access was not granted. Reconnect the printer and approve access to use it."
          : "Bluetooth permission was not granted. Allow it in Android settings and select the printer again.", true);
        return;
      }
    }
    printerSettings = {
      ...printerSettings,
      name: device.name || (transport === "usb" || transport === "webusb" ? "USB printer" : "Bluetooth printer"),
      address: device.address || "",
      transport,
      vendorId: transport === "usb" || transport === "webusb" ? Number(device.vendorId) : null,
      productId: transport === "usb" || transport === "webusb" ? Number(device.productId) : null,
      serialNumber: transport === "usb" || transport === "webusb" ? device.serialNumber || "" : "",
    };
    if (persistPrinterSettings()) {
      setPrinterStatus(`Selected ${printerSettings.name}. Bill and KOT printing will now send directly without asking again for each ticket.`);
    } else {
      printerSettings = previousSettings;
      renderPrinterSettings(true);
    }
  } catch (error) {
    console.error("Could not set the selected printer.", error);
    setPrinterStatus(printerErrorMessage(error, "Selecting printer"), true);
  } finally {
    renderPrinterSettings(true);
  }
}

async function sendTicketToPrinter(canvas, description) {
  try {
    await window.RaswantiThermalPrint.printCanvas(canvas, printerSettings, printerSettings);
    notify(`${description} sent to ${printerSettings.name}.`);
    return true;
  } catch (error) {
    console.error(`Could not print ${description.toLowerCase()}.`, error);
    notify(printerErrorMessage(error, `Printing ${description.toLowerCase()}`));
    return false;
  }
}

function printUsingSystemDialog() {
  if (hasSavedPrinter() && !hasConfiguredDirectPrinter()) {
    notify("Direct printing is unavailable for this saved printer here. Opening the system print dialog.");
  }
  window.print();
}

async function printBill(bill) {
  if (!bill) {
    notify("That bill could not be found.");
    return;
  }
  if (isPrintingReceipt) return;
  isPrintingReceipt = true;
  try {
    if (!hasConfiguredDirectPrinter()) {
      printUsingSystemDialog();
      return;
    }
    const ticket = await window.RaswantiThermalPrint.renderReceipt(bill, printerSettings);
    await sendTicketToPrinter(ticket.canvas, "Bill");
  } catch (error) {
    console.error("Could not prepare the bill for thermal printing.", error);
    notify(error && error.message ? error.message : "Could not prepare the bill for printing.");
  } finally {
    isPrintingReceipt = false;
  }
}

async function printKotTicket(kot) {
  if (!hasConfiguredDirectPrinter()) {
    printUsingSystemDialog();
    return true;
  }
  try {
    const ticket = window.RaswantiThermalPrint.renderKot(kot, printerSettings);
    return await sendTicketToPrinter(ticket.canvas, "Kitchen ticket");
  } catch (error) {
    console.error("Could not prepare the kitchen ticket for thermal printing.", error);
    notify(error && error.message ? error.message : "Could not prepare the kitchen ticket for printing.");
    return false;
  }
}

async function testPrinter() {
  if (!hasSavedPrinter() || !hasConfiguredDirectPrinter()) {
    notify("Select a printer in More before running a test print.");
    return;
  }
  const testKOT = {
    order: { modeLabel: "Printer setup", customer: "Test ticket" },
    number: "TEST",
    createdAt: new Date().toISOString(),
    changes: [{ name: "Bluetooth print test", quantity: 1 }],
    reprint: false,
  };
  try {
    const ticket = window.RaswantiThermalPrint.renderKot(testKOT, printerSettings);
    await sendTicketToPrinter(ticket.canvas, "Test ticket");
  } catch (error) {
    console.error("Could not prepare a printer test ticket.", error);
    notify(error && error.message ? error.message : "Could not prepare a printer test ticket.");
  }
}

function initializePrinterSettings() {
  renderPrinterSettings();
  $("#refreshPrintersButton").addEventListener("click", listPairedPrinters);
  $("#scanBlePrintersButton").addEventListener("click", scanBlePrinters);
  $("#findUsbPrintersButton").addEventListener("click", findUsbPrinters);
  $("#savePrinterButton").addEventListener("click", useSelectedPrinter);
  $("#testPrinterButton").addEventListener("click", testPrinter);
  $("#printerDeviceSelect").addEventListener("change", () => {
    const device = availablePrinters[Number($("#printerDeviceSelect").value)];
    const canConfigure = device && (device.transport === "webusb" ? canUseWebUSB() : Boolean(getThermalPrinter()));
    $("#savePrinterButton").disabled = !canConfigure || !$("#printerDeviceSelect").value;
  });
  $("#removePrinterButton").addEventListener("click", () => {
    const previous = printerSettings;
    printerSettings = {
      ...printerSettings,
      name: "",
      address: "",
      transport: "bluetooth",
      vendorId: null,
      productId: null,
      serialNumber: "",
    };
    if (persistPrinterSettings()) {
      setPrinterStatus("Printer removed. New bills and kitchen tickets will use the system print dialog.");
    } else printerSettings = previous;
  });
  $("#printerPaperWidth").addEventListener("change", (event) => {
    const previous = printerSettings;
    printerSettings = { ...printerSettings, paperWidth: Number(event.target.value) };
    if (!persistPrinterSettings()) {
      printerSettings = previous;
      renderPrinterSettings(true);
    }
  });
  $("#printerDensity").addEventListener("change", (event) => {
    const previous = printerSettings;
    printerSettings = { ...printerSettings, density: Number(event.target.value) };
    if (!persistPrinterSettings()) {
      printerSettings = previous;
      renderPrinterSettings(true);
    }
  });
}

function seedLocalQrPreviewTables() {
  if (!IS_LOCAL_PREVIEW || localStorage.getItem(LOCAL_PREVIEW_SEED_KEY) === "1") return;
  const seededTables = [...new Set([...tableNumbers, 1, 2, 3, 4])].sort((left, right) => left - right);
  tableNumbers = seededTables;
  try {
    localStorage.setItem(STORAGE_KEYS.tables, JSON.stringify(seededTables));
    localStorage.setItem(LOCAL_PREVIEW_SEED_KEY, "1");
    tableQrTokens = readTableQrTokens(tableNumbers);
  } catch (error) {
    showNotice("Could not seed the four local preview tables. Check browser storage before testing QR ordering.");
    console.error("Could not seed local QR preview tables.", error);
  }
}

function initialize() {
  history.replaceState({ raswantiBillingView: activeViewName }, "", location.href);
  updateMobileBackButton();
  $("#todayLabel").textContent = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
  elements.taxRate.value = String(taxRate);
  if ($("#moreTaxRate")) $("#moreTaxRate").value = String(taxRate);
  initializePrinterSettings();
  if (IS_LOCAL_PREVIEW) {
    $("#homeView .trial-banner strong").textContent = "Local QR preview";
    $("#homeView .trial-banner span").textContent = "This preview is isolated from live Supabase data.";
  }
  $("#qrOrderSettingsCard").hidden = false;
  if (IS_LOCAL_PREVIEW) {
    $("#qrOrderSettingsTitle").textContent = "Table QR ordering · local preview";
    $("#qrOrderSettingsDescription").textContent = "Preview orders stay on this local server and do not sync to the live website.";
  } else {
    $("#qrOrderSettingsTitle").textContent = "Table QR ordering";
    $("#qrOrderSettingsDescription").textContent = "Guests can order from these links while this staff app is online. QR orders are shared publicly; do not include sensitive information.";
  }
  $("#printTableQrsButton").addEventListener("click", printTableQrCodes);
  renderTableControls();
  renderAll();
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  if (target.closest(".sidebar-toggle")) {
    if (window.matchMedia("(max-width: 740px)").matches) {
      navigateBack();
      return;
    }
    document.querySelector(".sidebar").classList.toggle("collapsed");
    const collapsed = document.querySelector(".sidebar").classList.contains("collapsed");
    target.closest(".sidebar-toggle").textContent = collapsed ? "›" : "‹";
    return;
  }

  const viewButton = target.closest("[data-view]");
  if (viewButton) {
    if (viewButton instanceof HTMLAnchorElement) event.preventDefault();
    setView(viewButton.dataset.view);
    return;
  }

  const menuImportButton = target.closest("[data-open-menu-import]");
  if (menuImportButton) {
    openMenuImportDialog(menuImportButton.dataset.menuImportMode || "");
    return;
  }

  const dashboardMetric = target.closest("[data-dashboard-metric]");
  if (dashboardMetric) {
    activeDashboardMetric = dashboardMetric.dataset.dashboardMetric;
    document.querySelectorAll("[data-dashboard-metric]").forEach((button) => button.classList.toggle("active", button === dashboardMetric));
    renderDashboard();
    return;
  }

  const orderTable = target.closest("[data-order-table]");
  if (orderTable) {
    const closeTableButton = target.closest("small");
    const tableNumber = Number(orderTable.dataset.orderTable);
    if (closeTableButton) {
      if (runningOrders.some((order) => order && Number(order.table) === tableNumber)) {
        notify(`Table ${tableNumber} has a running order. Close that order before removing the table.`);
        return;
      }
      if (incomingQrOrders.some((order) => Number(order.table) === tableNumber)) {
        notify(`Table ${tableNumber} has a new QR order. Accept or reject it before removing the table.`);
        return;
      }
      if (elements.orderTableSelect.value === String(tableNumber) && orderCart.size > 0) {
        notify("Save or clear the current table order before removing this table.");
        return;
      }
      if (!window.confirm(`Remove Table ${tableNumber}?`)) return;
      const nextTables = tableNumbers.filter((number) => number !== tableNumber);
      if (!save(STORAGE_KEYS.tables, nextTables)) return;
      tableNumbers = nextTables;
      removeTableQrToken(tableNumber);
      renderTableQrCodes();
      if (activeOrderTable === String(tableNumber)) {
        loadTableOrder(tableNumbers.length ? String(tableNumbers[0]) : "");
      }
      renderTableControls(activeOrderTable);
      updateOrderModeFields();
      renderOrderItems();
      return;
    }
    switchOrderTable(orderTable.dataset.orderTable);
    return;
  }

  if (target.closest("#addTableButton")) {
    addTable();
    return;
  }

  const acceptQrOrderButton = target.closest("[data-qr-order-accept]");
  if (acceptQrOrderButton) {
    void handleQrOrder(acceptQrOrderButton.dataset.qrOrderAccept, "accepted");
    return;
  }

  const rejectQrOrderButton = target.closest("[data-qr-order-reject]");
  if (rejectQrOrderButton) {
    void handleQrOrder(rejectQrOrderButton.dataset.qrOrderReject, "rejected");
    return;
  }

  const runningFilter = target.closest("[data-running-filter]");
  if (runningFilter) {
    activeRunningFilter = runningFilter.dataset.runningFilter;
    document.querySelectorAll("[data-running-filter]").forEach((button) => button.classList.toggle("active", button === runningFilter));
    renderRunningOrders();
    return;
  }

  const orderMode = target.closest("[data-order-mode]");
  if (orderMode) {
    switchOrderMode(orderMode.dataset.orderMode);
    return;
  }

  if (target.closest("#paymentSummaryToggle")) {
    const details = $("#orderPaymentDetails");
    details.hidden = !details.hidden;
    $("#paymentSummaryToggle").setAttribute("aria-expanded", String(!details.hidden));
    return;
  }

  const orderProduct = target.closest("[data-order-add-product]");
  if (orderProduct) {
    const product = products.find((entry) => entry.id === orderProduct.dataset.orderAddProduct);
    if (!product) return;
    const existing = orderCart.get(product.id);
    orderCart.set(product.id, existing ? { ...existing, quantity: existing.quantity + 1 } : { ...product, quantity: 1 });
    renderOrderItems();
    return;
  }

  const orderCartAction = target.closest("[data-order-cart-action]");
  if (orderCartAction) {
    const item = orderCart.get(orderCartAction.dataset.orderCartId);
    if (!item) return;
    const quantity = item.quantity + (orderCartAction.dataset.orderCartAction === "increase" ? 1 : -1);
    if (quantity <= 0) orderCart.delete(item.id);
    else orderCart.set(item.id, { ...item, quantity });
    renderOrderItems();
    return;
  }

  const orderCartRemove = target.closest("[data-order-cart-remove]");
  if (orderCartRemove) {
    orderCart.delete(orderCartRemove.dataset.orderCartRemove);
    renderOrderItems();
    return;
  }

  const editRunningOrder = target.closest("[data-edit-running-order]");
  if (editRunningOrder) {
    openRunningOrderDialog(runningOrders.find((order) => order && order.id === editRunningOrder.dataset.editRunningOrder));
    return;
  }

  const closeRunningOrder = target.closest("[data-close-running-order]");
  if (closeRunningOrder) {
    editingRunningOrderId = "";
    completeRunningOrder(closeRunningOrder.dataset.closeRunningOrder, false);
    return;
  }

  const categoryButton = target.closest("[data-category]");
  if (categoryButton) {
    activeCategory = categoryButton.dataset.category;
    renderCategories();
    renderProducts();
    return;
  }

  const productButton = target.closest("[data-add-product]");
  if (productButton) {
    const product = products.find((entry) => entry.id === productButton.dataset.addProduct);
    if (!product) return;
    const existing = cart.get(product.id);
    cart.set(product.id, existing
      ? { ...existing, quantity: existing.quantity + 1 }
      : { ...product, quantity: 1 });
    renderCart();
    return;
  }

  const cartButton = target.closest("[data-cart-action]");
  if (cartButton) {
    const item = cart.get(cartButton.dataset.cartId);
    if (!item) return;
    const quantity = item.quantity + (cartButton.dataset.cartAction === "increase" ? 1 : -1);
    if (quantity <= 0) cart.delete(item.id);
    else cart.set(item.id, { ...item, quantity });
    renderCart();
    return;
  }

  const editButton = target.closest("[data-edit-product]");
  if (editButton) {
    const product = products.find((entry) => entry.id === editButton.dataset.editProduct);
    if (product) openProductDialog(product);
    return;
  }

  const deleteButton = target.closest("[data-delete-product]");
  if (deleteButton) {
    const product = products.find((entry) => entry.id === deleteButton.dataset.deleteProduct);
    if (!product || !window.confirm(`Delete ${product.name} from your menu?`)) return;
    const nextProducts = products.filter((entry) => entry.id !== product.id);
    if (!save(STORAGE_KEYS.products, nextProducts)) return;
    products = nextProducts;
    cart.delete(product.id);
    renderAll();
    if (elements.runningOrderDialog.open) renderOrderProducts();
    notify("Product deleted.");
    return;
  }

  const billButton = target.closest("[data-view-bill]");
  if (billButton) {
    showBill(bills.find((bill) => bill.id === billButton.dataset.viewBill));
    return;
  }

  const deleteBillButton = target.closest("[data-delete-bill]");
  if (deleteBillButton) {
    deleteBill(deleteBillButton.dataset.deleteBill);
    return;
  }

  const closeButton = target.closest("[data-close-dialog]");
  if (closeButton) {
    const dialog = closeButton.closest("dialog");
    if (dialog === elements.runningOrderDialog && !persistActiveOrderDraft()) return;
    if (dialog === elements.kotDialog) pendingKOT = null;
    dialog.close();
    return;
  }

  if (target.closest("[data-open-product]")) openProductDialog();
});

$("#scanMenuButton").addEventListener("click", () => elements.menuPhotoInput.click());
$("#uploadMenuCsvButton").addEventListener("click", () => elements.menuCsvInput.click());
$("#downloadMenuTemplateButton").addEventListener("click", downloadMenuCsvTemplate);
elements.importMenuProductsButton.addEventListener("click", importMenuProducts);
elements.menuPhotoInput.addEventListener("change", async () => {
  const files = [...elements.menuPhotoInput.files];
  elements.menuPhotoInput.value = "";
  if (files.length) await scanMenuPhotos(files);
});
elements.menuCsvInput.addEventListener("change", async () => {
  const file = elements.menuCsvInput.files[0];
  elements.menuCsvInput.value = "";
  if (file) await loadMenuCsv(file);
});
elements.menuImportRows.addEventListener("input", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.matches("[data-import-name]")) return;
  const row = input.closest(".menu-import-row");
  const existing = products.find((product) => normalizedMenuName(product.name) === normalizedMenuName(input.value));
  row.querySelector("[data-import-action]").textContent = existing ? "Existing item — update" : "New product";
});

let runningFabDrag = null;
let suppressRunningFabClick = false;
elements.mobileRunningFab.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  const bounds = elements.mobileRunningFab.getBoundingClientRect();
  runningFabDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    left: bounds.left,
    top: bounds.top,
    moved: false,
  };
  suppressRunningFabClick = false;
  elements.mobileRunningFab.setPointerCapture(event.pointerId);
});
elements.mobileRunningFab.addEventListener("pointermove", (event) => {
  if (!runningFabDrag || runningFabDrag.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - runningFabDrag.startX;
  const deltaY = event.clientY - runningFabDrag.startY;
  if (!runningFabDrag.moved && Math.hypot(deltaX, deltaY) < 6) return;
  runningFabDrag.moved = true;
  const maxLeft = Math.max(0, document.documentElement.clientWidth - elements.mobileRunningFab.offsetWidth);
  const maxTop = Math.max(0, document.documentElement.clientHeight - elements.mobileRunningFab.offsetHeight);
  elements.mobileRunningFab.style.left = `${Math.max(0, Math.min(maxLeft, runningFabDrag.left + deltaX))}px`;
  elements.mobileRunningFab.style.top = `${Math.max(0, Math.min(maxTop, runningFabDrag.top + deltaY))}px`;
  elements.mobileRunningFab.style.right = "auto";
  elements.mobileRunningFab.style.bottom = "auto";
});
elements.mobileRunningFab.addEventListener("pointerup", (event) => {
  if (!runningFabDrag || runningFabDrag.pointerId !== event.pointerId) return;
  suppressRunningFabClick = runningFabDrag.moved;
  runningFabDrag = null;
});
elements.mobileRunningFab.addEventListener("pointercancel", () => {
  runningFabDrag = null;
});
elements.mobileRunningFab.addEventListener("click", (event) => {
  if (!suppressRunningFabClick) return;
  event.preventDefault();
  event.stopPropagation();
  suppressRunningFabClick = false;
});
window.addEventListener("resize", () => {
  updateMobileBackButton();
  if (!elements.runningOrderDialog.open || !elements.mobileRunningFab.style.left) return;
  const bounds = elements.mobileRunningFab.getBoundingClientRect();
  const maxLeft = Math.max(0, document.documentElement.clientWidth - elements.mobileRunningFab.offsetWidth);
  const maxTop = Math.max(0, document.documentElement.clientHeight - elements.mobileRunningFab.offsetHeight);
  elements.mobileRunningFab.style.left = `${Math.max(0, Math.min(maxLeft, bounds.left))}px`;
  elements.mobileRunningFab.style.top = `${Math.max(0, Math.min(maxTop, bounds.top))}px`;
});
window.addEventListener("popstate", (event) => {
  const dialogs = [...document.querySelectorAll("dialog[open]")];
  const openDialog = dialogs[dialogs.length - 1];
  if (openDialog) {
    if (openDialog === elements.runningOrderDialog && !persistActiveOrderDraft()) {
      history.pushState({ raswantiBillingView: activeViewName }, "", location.href);
      return;
    }
    if (openDialog === elements.kotDialog) pendingKOT = null;
    openDialog.close();
    history.pushState({ raswantiBillingView: activeViewName }, "", location.href);
    return;
  }
  const targetView = event.state && event.state.raswantiBillingView;
  setView(targetView || "home", false);
});

$("#productSearch").addEventListener("input", renderProducts);
$("#salesPeriod").addEventListener("change", renderDashboard);
elements.billSearch.addEventListener("input", renderBills);
$("#billOrderTypeFilter").addEventListener("change", renderBills);
elements.discount.addEventListener("input", renderCart);
elements.taxRate.addEventListener("input", () => {
  const nextRate = Number(elements.taxRate.value);
  if (!Number.isFinite(nextRate) || nextRate < 0 || nextRate > 28) {
    elements.taxRate.setCustomValidity("Enter a GST rate from 0 to 28 percent.");
    return;
  }
  elements.taxRate.setCustomValidity("");
  taxRate = nextRate;
  save(STORAGE_KEYS.taxRate, taxRate);
  renderCart();
});
elements.paymentMethod.addEventListener("change", updatePaymentFields);
elements.cashReceived.addEventListener("input", updateChange);
$("#checkoutButton").addEventListener("click", startCheckout);
$("#clearCartButton").addEventListener("click", () => {
  cart.clear();
  elements.customer.value = "";
  elements.discount.value = "0";
  renderCart();
});
$("#backupButton").addEventListener("click", exportBackup);
$("#addRunningOrderButton").addEventListener("click", () => openRunningOrderDialog());
$("#viewClosedOrdersButton").addEventListener("click", () => setView("bills"));
$("#orderItemSearch").addEventListener("input", renderOrderProducts);
elements.orderItemCategory.addEventListener("change", renderOrderProducts);
$("#addOrderCustomerButton").addEventListener("click", openCustomerDialog);
$("#qrOrderSoundToggle").addEventListener("click", () => void toggleQrOrderAlerts());
$("#qrOrderSoundTest").addEventListener("click", () => void testQrOrderAlert());
$("#orderCustomerSelect").addEventListener("change", () => {
  const selectedCustomer = customers.find((customer) => customer && customer.id === $("#orderCustomerSelect").value);
  activeCustomerLoyaltyPercent = selectedCustomer ? Number(selectedCustomer.loyaltyDiscountPercent) || 0 : 0;
  renderOrderItems();
});
$("#saveRunningOrderButton").addEventListener("click", saveRunningOrder);
$("#billOnlyRunningOrderButton").addEventListener("click", () => completeRunningOrder(editingRunningOrderId, false));
$("#billPrintRunningOrderButton").addEventListener("click", () => completeRunningOrder(editingRunningOrderId, true));
$("#previewKotButton").addEventListener("click", openKOTPreview);
$("#printKotButton").addEventListener("click", () => void printPendingKOT());
elements.orderDiscount.addEventListener("input", renderOrderItems);
elements.orderServiceCharge.addEventListener("input", renderOrderItems);
$("#runningOrderSettingsButton").addEventListener("click", () => {
  if (!persistActiveOrderDraft()) return;
  elements.runningOrderDialog.close();
  setView("more");
});
elements.orderTableSelect.addEventListener("change", () => {
  switchOrderTable(elements.orderTableSelect.value);
});
$("#moreTaxRate").addEventListener("input", () => {
  const nextRate = Number($("#moreTaxRate").value);
  if (!Number.isFinite(nextRate) || nextRate < 0 || nextRate > 28) return;
  taxRate = nextRate;
  elements.taxRate.value = String(nextRate);
  save(STORAGE_KEYS.taxRate, taxRate);
  renderCart();
});
$("#printReceiptButton").addEventListener("click", () => void printBill(activeReceiptBill));
elements.runningOrderDialog.addEventListener("cancel", (event) => {
  if (!persistActiveOrderDraft()) event.preventDefault();
});

elements.checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const total = getAmounts().total;
  const received = Number(elements.cashReceived.value);
  if (elements.paymentMethod.value === "Cash" && (!Number.isFinite(received) || received < total)) {
    elements.checkoutError.textContent = "Cash received must be at least the amount due.";
    elements.checkoutError.hidden = false;
    return;
  }
  const bill = makeBill();
  const nextBills = [...bills, bill];
  if (!save(STORAGE_KEYS.bills, nextBills)) return;
  bills = nextBills;
  cart.clear();
  elements.customer.value = "";
  elements.discount.value = "0";
  elements.checkoutDialog.close();
  renderAll();
  showBill(bill);
});

elements.customerForm.addEventListener("submit", saveCustomer);

elements.productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = elements.productName.value.trim();
  const category = elements.productCategory.value.trim();
  const price = Number(elements.productPrice.value);
  if (!name || !category || !Number.isFinite(price) || price < 0) {
    elements.productError.textContent = "Enter a name, category, and valid non-negative price.";
    elements.productError.hidden = false;
    return;
  }
  const productId = elements.productForm.dataset.productId;
  const existing = products.find((product) => product.id === productId);
  const product = { id: existing ? existing.id : `product-${globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now()}`, name, category, price };
  const nextProducts = existing
    ? products.map((entry) => entry.id === existing.id ? product : entry)
    : [...products, product];
  if (!save(STORAGE_KEYS.products, nextProducts)) return;
  products = nextProducts;
  if (existing && cart.has(existing.id)) cart.set(existing.id, { ...product, quantity: cart.get(existing.id).quantity });
  elements.productDialog.close();
  renderAll();
  if (elements.runningOrderDialog.open) renderOrderProducts();
  notify(existing ? "Product updated." : "Product added.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !elements.billingView.hidden && !document.querySelector("dialog[open]") && !event.ctrlKey && !event.metaKey && !event.altKey && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    $("#productSearch").focus();
  }
  if (event.key === "Escape") {
    const dialogs = [...document.querySelectorAll("dialog[open]")];
    const dialog = dialogs[dialogs.length - 1];
    if (!dialog) return;
    event.preventDefault();
    if (dialog === elements.runningOrderDialog && !persistActiveOrderDraft()) return;
    if (dialog === elements.kotDialog) pendingKOT = null;
    dialog.close();
  }
});

async function startApp() {
  seedLocalQrPreviewTables();
  await syncSupabaseToApp();
  initialize();
  await syncQrConfig();
  await refreshQrOrders();
  qrPollTimer = setInterval(() => void refreshQrOrders(), 2500);
  if (IS_LOCAL_PREVIEW) return;
  if (!raswantiSupabase) return;
  raswantiSupabase
    .channel("raswanti-app-state")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "raswanti_app_state" },
      () => {
        void syncSupabaseToApp().then(() => renderAll());
      },
    )
    .subscribe();
}

void startApp();

if (!IS_LOCAL_PREVIEW && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Could not register offline service worker:", error);
    });
  });
}

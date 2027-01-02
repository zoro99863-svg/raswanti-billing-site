# Raswanti Billing

A simple, password-free counter billing app for Raswanti Ice Cream & Fast Food.

## Use it

For photo scanning, serve this folder over local HTTP instead of opening the file directly. In PowerShell, run `py -m http.server 4173 --bind 127.0.0.1` from the app folder, then open `http://127.0.0.1:4173/`.

With the server running, open `http://127.0.0.1:4173/` in a modern browser on desktop, tablet, or phone. On phones, the logo and navigation stay in a horizontal bar at the top, including **Orders** for direct access to Running Orders. Android system Back and the top-left Back button close the current dialog first, then return to the previous app screen. Products appear before the cart and the payment button stays reachable while scrolling. The running-order editor uses the full screen; tables scroll horizontally and the order summary and actions are below the menu. Use the editor's header **Back** button or drag the floating round button anywhere on screen and tap it to return to Running Orders. Bills can be permanently deleted from history after confirmation; deleted bills are removed from report totals too. Choose products to build a bill, adjust quantities or discount, set GST if needed, and take payment. Use **View Running Orders** for dine-in, takeaway, and delivery orders. Each dine-in table has its own saved order; selecting another table saves the current table and loads only the selected table's items. **Print KOT** sends only new or changed quantities to the kitchen, while **Bill** or **Bill & Print** completes that table's bill. **Save order** leaves it open. **Items** maintains the menu.

Open **More → Receipt printer** to set up printing. In the Android APK, connect the USB printer (OTG may be required), tap **Connect USB printer**, select it, then tap **Use this printer** and approve Android's USB prompt. The OS may ask again after the printer is disconnected and reconnected, but not for every ticket. Bluetooth SPP printers can be paired in Android settings and selected with **Find paired printers**; BLE-only printers can be found with **Scan nearby BLE**.

On the website, direct USB printing requires HTTPS and a WebUSB-capable browser such as Chrome or Edge. Tap **Connect USB printer** and choose the printer in the browser's device chooser; after setup, bills and kitchen tickets print directly without another chooser prompt. Browser, OS, and printer interfaces can limit USB access; unsupported browsers continue to use the system print dialog. The default is 58 mm paper and normal print darkness; use **Print test** to check the connection and ticket format. Printer settings and authorization are local to that device/browser.

## Table QR ordering

The deployed Vercel app and Android staff app use the hosted QR API. In **More → Table QR ordering**, print the QR codes for the four tables. Guests scan a code, add menu items, and submit an order; the staff app must be online and open to receive orders. In **Orders**, tap **Enable sound alerts** and test the chime on the staff device. Android/browser audio requires this user gesture and follows device media volume. Accepted orders join the table's running order for staff review and KOT printing.

For isolated testing, run `npm install`, then `npm run dev` and open `http://localhost:4173/`. This preview uses an in-memory queue and does not sync with production; restarting it clears preview orders.

The hosted QR queue currently has no staff login or rate limiting. Its records use the existing publicly readable/writable Supabase state table, so anyone with the public app/API access may view or change QR orders. Do not include confidential customer information.

The linked PeriPeri 2-inch product listing describes Bluetooth 5.0 and 55–58 mm paper, but does not confirm ESC/POS or Bluetooth SPP compatibility. The app sends 58 mm, 203-dpi ESC/POS raster tickets; compatibility cannot be confirmed until the printer is paired and tested. If it does not appear as a paired SPP or discoverable BLE printer, its Bluetooth protocol may not be compatible.

Use **Scan / upload menu** from Products, or the menu setup shortcuts in Running Orders. Photo scanning recognizes English and Hindi text on this device using the bundled OCR runtime and language data; photos are not sent to a service. Check the editable preview before importing. A matching product name updates that product, while new names are added. CSV files can use `name,category,price` columns; **Download CSV template** provides an example, and malformed or duplicate rows are reported. Photo scanning needs the app served from a local HTTP server because browsers restrict OCR workers when opening `index.html` directly as a `file://` page.

## Your data

Products, customers and loyalty discounts, GST rate, completed bills, running orders (including KOT history), and table setup are synced to the shared Supabase database and also cached in the browser. **No staff sign-in is enabled.** Anyone who knows the public site address can read or change shared records; do not store confidential customer information unless access controls are added. **Export backup** downloads browser records as JSON; keep the file somewhere safe.

GST is optional and defaults to 0%. Confirm the rate and tax treatment that apply to your business before using GST figures on customer bills.

## GitHub and deployment

`npm run check` validates JavaScript syntax and verifies the local files required by the app and OCR. GitHub Actions runs this check on pushes and pull requests to `main` in the public [source repository](https://github.com/zoro99863-svg/raswanti-billing). The separate public [site repository](https://github.com/zoro99863-svg/raswanti-billing-site) contains the static app files for Vercel. Connect that repository to the Vercel project with the project root set to `/`; pushes to `main` then create deployments. The app source, logo, menu, QR image, and OCR assets are public.

## Android APK

The Android build wraps the complete static app in a native WebView shell using Capacitor. Pushes to `main` and manual `Build Android APK` workflow runs build and publish `app-debug.apk` to the latest Android release.

To build locally on Windows, install Node.js 22+, Android Studio, and the Android SDK, then run:

```powershell
npm install
npx cap add android
npm run android:build
```

The debug APK will be written to `android/app/build/outputs/apk/debug/app-debug.apk`.

## Important production limitation

This is a static app with shared Supabase storage and no staff sign-in. Cloud access is public and is not suitable for confidential business records. Local browser storage is a fallback, not a complete offline-sync queue. Keep regular JSON backups. A protected multi-user POS needs authenticated access and server-side authorization.

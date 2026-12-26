# Raswanti Billing

A simple, password-free counter billing app for Raswanti Ice Cream & Fast Food.

## Use it

For photo scanning, serve this folder over local HTTP instead of opening the file directly. In PowerShell, run `py -m http.server 4173 --bind 127.0.0.1` from the app folder, then open `http://127.0.0.1:4173/`.

With the server running, open `http://127.0.0.1:4173/` in a modern browser on desktop, tablet, or phone. On phones, the logo and navigation stay in a horizontal bar at the top, including **Orders** for direct access to Running Orders. Android system Back and the top-left Back button close the current dialog first, then return to the previous app screen. Products appear before the cart and the payment button stays reachable while scrolling. The running-order editor uses the full screen; tables scroll horizontally and the order summary and actions are below the menu. Use the editor's header **Back** button or drag the floating round button anywhere on screen and tap it to return to Running Orders. Bills can be permanently deleted from history after confirmation; deleted bills are removed from report totals too. Choose products to build a bill, adjust quantities or discount, set GST if needed, and take payment. Use **View Running Orders** for dine-in, takeaway, and delivery orders. Each dine-in table has its own saved order; selecting another table saves the current table and loads only the selected table's items. **Print KOT** sends only new or changed quantities to the kitchen, while **Bill** or **Bill & Print** completes that table's bill. **Save order** leaves it open. **Items** maintains the menu.

Printing uses the device's normal print dialog so the printer driver or Android print service controls paper width and printer selection. Pair the Bluetooth printer and install/enable its driver or print service first; Bluetooth pairing alone does not make every printer available to a browser. In the print dialog, choose the thermal printer and its 58mm or 80mm roll setting.

Use **Scan / upload menu** from Products, or the menu setup shortcuts in Running Orders. Photo scanning recognizes English and Hindi text on this device using the bundled OCR runtime and language data; photos are not sent to a service. Check the editable preview before importing. A matching product name updates that product, while new names are added. CSV files can use `name,category,price` columns; **Download CSV template** provides an example, and malformed or duplicate rows are reported. Photo scanning needs the app served from a local HTTP server because browsers restrict OCR workers when opening `index.html` directly as a `file://` page.

## Your data

Products, customers and loyalty discounts, GST rate, completed bills, running orders (including KOT history), and table setup are synced to the shared Supabase database and also cached in the browser. **No staff sign-in is enabled.** Anyone who knows the public site address can read or change shared records; do not store confidential customer information unless access controls are added. **Export backup** downloads browser records as JSON; keep the file somewhere safe.

GST is optional and defaults to 0%. Confirm the rate and tax treatment that apply to your business before using GST figures on customer bills.

## GitHub and deployment

`npm run check` validates JavaScript syntax and verifies the local files required by the app and OCR. GitHub Actions runs this check on pushes and pull requests to `main` in the public [source repository](https://github.com/zoro99863-svg/raswanti-billing). The separate public [site repository](https://github.com/zoro99863-svg/raswanti-billing-site) contains the static app files for Vercel. Connect that repository to the Vercel project with the project root set to `/`; pushes to `main` then create deployments. The app source, logo, menu, QR image, and OCR assets are public.

## Important production limitation

This is a static app with shared Supabase storage and no staff sign-in. Cloud access is public and is not suitable for confidential business records. Local browser storage is a fallback, not a complete offline-sync queue. Keep regular JSON backups. A protected multi-user POS needs authenticated access and server-side authorization.

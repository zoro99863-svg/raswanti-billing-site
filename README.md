# Raswanti Billing — public site

This repository contains the static files required to publish the Raswanti Billing app on Vercel. The private source repository is [raswanti-billing](https://github.com/zoro99863-svg/raswanti-billing).

The site is public. Its JavaScript, logo, menu, payment QR, and OCR assets are downloadable by visitors. The app syncs bills, products, customers, and orders to a shared Supabase database, but there is no staff sign-in; anyone who knows the site address can read or change shared records. Do not store confidential customer information. Export regular JSON backups; this site does not provide server-side backups.

The Vercel static deployment does not host the QR-order API. Table QR ordering and staff sound alerts remain local-preview-only until a secure hosted backend is added.

Connect this repository to a Vercel project with the project root set to `/`. Pushes to `main` then create production deployments. Vercel excludes this README, package metadata, and check scripts from the deployed site.

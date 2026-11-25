# Aria Coffe

The English, left-to-right café ordering website at **https://ariavisionapps.com/aria-coffe/**.

This is a static page within the existing Aria Vision Cloudflare Pages repository. No build step, dependency installation, login, or separate hosting service is needed. The root `_redirects` file sends `/aria-coffe` to `/aria-coffe/`; the HTML base URL ensures assets and navigation stay within the café route.

## Preview locally

Serve the repository root, not this subdirectory:

```powershell
cd D:\Projects\ariavisionapps-site
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/aria-coffe/`.

## Menu and ordering

`menu.js` owns the café name, illustrative USD prices in integer cents, products, drink options, and allergen copy. Only the name Aria Coffe was provided by the owner; the menu prices and currency should be replaced with approved café data before real-world ordering is enabled.

`order.js` validates options, calculates totals, combines matching selections, and restores the cart safely from browser storage. `app.js` handles search, category navigation, drink customization, the ticket cart, and order confirmation.

Checkout is explicitly **Place demo order**. No payment is collected, no order is sent to the café, and customer names stay in page memory. A real ordering backend must validate product IDs, options, prices, and fulfillment on the server before the demo wording is removed.

## Assets

Eight original generated photographs are included in `assets/`, each in 240, 480, 800, and 1200 pixel WebP variants. Total WebP size is approximately 1.70 MB. DM Sans and DM Serif Text are hosted locally with their font licenses. `IMAGE-PROMPTS.md` records the photography prompts.

## Validation

From this folder, run `npm test` for seven cart/pricing tests. From the repository root, run `node scripts/route-audit.mjs` for the existing route checks, including the café page and redirect.

The original ordering experience was checked at 360 × 640, 360 × 800, 768 × 1024, and 1440 × 1000 in Chromium. Extra-shot pricing, size/milk selection, quantity changes, search, pastries, cart persistence, and demo checkout were exercised. All 32 image files decoded correctly. Testing used viewport emulation on Windows, not physical mobile devices or every browser.

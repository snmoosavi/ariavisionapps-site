# Aria Food

A bilingual restaurant ordering demo at **https://ariavisionapps.com/aria-food/**, built to showcase an engaging restaurant website to prospective clients.

German is the default language. English is available throughout the menu, options, cart, checkout, validation messages, and confirmation. Both languages use a left-to-right layout. Three themes are available: Original, Midnight, and Botanical.

The site runs as a static directory in the existing Aria Vision Cloudflare Pages repository. It needs no build step, package installation, separate service, or login. The root `_redirects` file sends `/aria-food` to `/aria-food/` with a permanent 301 redirect. The page declares the same trailing-slash canonical URL and uses `/aria-food/` as its asset base.

## Run locally

Serve the repository root so the absolute base URL resolves correctly:

```powershell
cd D:\Projects\ariavisionapps-site
python -m http.server 4181 --bind 127.0.0.1
```

Open `http://127.0.0.1:4181/aria-food/`.

## Menu and configuration

The menu contains 32 dishes in eight categories: burgers, pizza, chicken, wraps, sides, plant-based food, desserts, and drinks. Prices are illustrative EUR amounts stored as integer cents. Ingredients, allergens, and calorie estimates describe sample recipes and require restaurant approval before real-world use.

- `menu.js` defines bilingual categories, product copy, prices, image IDs, dietary tags, and customization groups. Single-choice options use a choice ID; multiple-choice options use an array of choice IDs. Default selections match each displayed starting price.
- `order.js` validates choices, merges identical configurations, enforces a maximum quantity of 20 per configuration, and calculates totals from the current menu. Stored prices are never trusted. `ARIA10` applies a 10% demo discount; demo delivery costs EUR 2.90 below EUR 30 after discounts and is free from EUR 30. Pickup is free.
- `i18n.js` owns interface translations and interpolation tokens. German and English strings use matching tokens.
- `preferences.js` restores the selected language and theme before the first paint, with German and Original as first-visit defaults.
- `app.js` connects search, categories, dietary filters, sorting, saved favorites, customization, the cart, and demo checkout.
- `styles.css` contains layout, responsive breakpoints, theme tokens, and restrained motion. Reduced-motion preferences disable decorative animation.
- `index.html` provides the page structure, metadata, canonical URL, and accessible controls.

Language, theme, saved favorites, and cart state use browser local storage. The checkout form keeps customer name, address, and order notes only in page memory; they are not sent to a restaurant or stored by a backend.

## Demo checkout

The final action is explicitly **Demo-Bestellung aufgeben** / **Place demo order**. It produces a local demo confirmation. No payment is collected, no real order is submitted, and no food is prepared or delivered. Pickup and delivery choices demonstrate the intended experience.

Before enabling real orders, connect a restaurant-approved ordering and payment backend, validate product IDs, options, prices, fulfillment, and availability on the server, and replace the illustrative menu, recipes, and policies with approved business information.

## Local assets

Original AI-generated food photography is included locally in `assets/`. Each product has its own image ID and responsive WebP variants; the featured burger also has a larger hero image. Photos and fonts do not require third-party runtime requests. The local DM Sans font includes its SIL Open Font License in `assets/dm-sans-LICENSE.txt`.

## Validation

No dependency installation is needed. From this directory, run the data, order logic, and localization tests:

```powershell
node --test tests/order.test.mjs
```

From the repository root, check the existing and new routes:

```powershell
node scripts/route-audit.mjs
```

The tests cover menu and translation completeness, unique product image IDs, default prices, customization, quantity limits, deterministic cart merging, discounts, delivery thresholds, and untrusted stored data. Browser layout, image loading, interactions, and deployment must also be checked on the completed site; unit and route tests alone do not verify those behaviors.

### Release checks — 2026-11-28

- All 11 automated tests and the repository route audit passed.
- Browser layout checked at 360 × 800, 768 × 1024, and 1440 × 1000, with no horizontal overflow. Original, Midnight, and Botanical themes were visually inspected.
- Completed German delivery and English mobile pickup demo orders. Verified paid cheese/bacon extras, quantity changes, ARIA10 discount, delivery threshold, name validation, order notes, and numbered confirmation receipts.
- Verified search, category navigation, vegan filtering, price sorting, favorites, option limits, and preference/cart persistence after reload. Browser console had no warnings or errors during these flows.
- The last menu item remained reachable above the fixed mobile cart; the page reserves 100px plus the safe-area inset when the cart is active.
- All 106 public local assets responded with HTTP 200 and matched their file sizes, including 97 WebP variants (6,524,026 bytes total), scripts, CSS, the local font, and favicon.

Photo prompts and generation provenance are recorded in `assets/PHOTO-SOURCES-A.md` and `assets/PHOTO-SOURCES-B.md`.
